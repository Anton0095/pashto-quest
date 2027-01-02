// Test build only. Keep IDs and numbers, never references to Three objects.
// Intercept the same allocation and disposal sites as renderer.info.memory.
import { readFileSync } from "node:fs";
import { basename } from "node:path";
export const trace = {
  name: "geometry-trace",
  setup(build) {
    build.onLoad({ filter: /three\.module\.js$/ }, ({ path }) => {
      const source = readFileSync(path, "utf8");
      const alloc = "info.memory.geometries ++;";
      const free = "info.memory.geometries --;";
      for (const token of [alloc, free])
        if (source.split(token).length !== 2)
          throw Error("Review Three geometry counters");
      return {
        contents: source
          .replace(
            alloc,
            alloc +
              `
        let root=object;
        while(root.parent && !root.parent.isScene)root=root.parent;
        const trace=window.geometryTrace;
        const group=root.userData.trace || root.type;
        if (group==="court actor.g" && !trace.cast.includes(geometry.id))
          throw Error("New resident geometry appeared after scene setup");
        const bytes=Object.values(geometry.attributes).concat(geometry.index || [])
          .reduce((sum,a)=>sum+a.array.byteLength,0);
        trace.live[geometry.id]={group,root:root.id,bytes};
        trace.added[group]=(trace.added[group]||0)+1;
      `,
          )
          .replace(
            free,
            free +
              `
        const trace=window.geometryTrace, group=trace.live[geometry.id].group;
        delete trace.live[geometry.id];
        trace.freed[group]=(trace.freed[group]||0)+1;
      `,
          ),
      };
    });
    build.onLoad({ filter: /\.ts$/ }, ({ path }) => {
      const file = basename(path, ".ts");
      const contents = readFileSync(path, "utf8").replace(
        /((?:sim\.)?scene)\.add\(([^;]+)\);/g,
        (_, scene, args) =>
          `{for(const node of [${args}]){node.userData.trace=${JSON.stringify(file + " " + args)};${scene}.add(node);}}`,
      );
      if (file === "world") {
        const render = "renderer.render(scene, camera);";
        if (!contents.includes(render)) throw Error("Review world draw hook");
        return {
          loader: "ts",
          contents: contents.replace(
            render,
            `
          if(!window.geometryTrace.cast){
            const ids=new Set();
            let meshes=0;
            for(const root of scene.children) if(root.userData.trace==="court actor.g"){
              root.traverse(o=>{ if(o.geometry){ ids.add(o.geometry.id); meshes++; } });
            }
            window.geometryTrace.cast=[...ids];
            window.geometryTrace.meshes=meshes;
          }
          ${render}`,
          ),
        };
      }
      return { contents, loader: "ts" };
    });
  },
};
