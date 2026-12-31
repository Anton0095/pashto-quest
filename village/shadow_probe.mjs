// Build diagnostic clients in /tmp only. Run on the baseline revision.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const build = readFileSync("build.mjs", "utf8");
for (const mode of ["control", "frozen", "unculled", "unshadowed"]) {
  const code = build
    .replace(
      "plugins: [plugin]",
      `plugins:[plugin,{name:"probe",setup(b){
 b.onLoad({filter:/world\\.ts$/}, ({path})=>{
 let contents=file(path);
 const mode="${mode}";
 if(mode==="unculled")contents=contents.replace("screenVillage(scene, paint, buildings);","");
 if(mode==="unshadowed")contents=contents.replace(/renderer.shadowMap.enabled = (!low|enabled);/,"renderer.shadowMap.enabled = false;");
 contents=contents.replace("renderer.render(scene, camera);", \`
   if ("${mode}"==="frozen" && window.framesDrawn) renderer.shadowMap.needsUpdate=false;
   window.framesDrawn=(window.framesDrawn||0)+1;
   if(renderer.shadowMap.enabled && renderer.shadowMap.needsUpdate)
      (window.refreshes ||= []).push(window.framesDrawn);
   renderer.render(scene, camera);
 \`);
 return {contents, loader:"ts"};
 });
 }}]`,
    )
    .replace('"Saykanda.html"', '"/tmp/Saykanda.html"');
  execFileSync(process.execPath, ["--input-type=module", "-e", code]);
  execFileSync("python", [
    "-m",
    "zipfile",
    "-c",
    "/tmp/" + mode + ".zip",
    "/tmp/Saykanda.html",
  ]);
}
