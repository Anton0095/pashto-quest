"""Compare player pose uploads and tailoring on the archived Update 18 route."""
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import json

def original(file):
    return check_output(["git","show","834cef3:village/"+file],text=True)

# Read the snapshot through esbuild. Keep both comparison switches out of play.
sources = {name:original(name) for name in ("world.ts","tailoring.ts","batches.ts","village.ts","main.ts")}
for mode in ["reference","freeze","plain"]:
    world = sources["world.ts"]
    if mode == "freeze":
        world = world.replace("if (player.g.visible) poseLimbs();",
            "if (player.g.visible && !player.g.userData.once){poseLimbs();player.g.userData.once=true;}")
    if mode == "plain":
        world = world.replace("tailor(part, g, coat, skin, hat, hair, scarf);",
            "part(g,0,1,0,.5,.66,.4,coat);part(g,0,1.55,0,.42,.44,.4,skin,ball);")
    assert mode=="reference" or sources["world.ts"] != world
    code = original("build.mjs").replace("plugins: [plugin]", """plugins: [{
       name:'snapshot',setup(build){
         const sources="""+json.dumps({**sources,"world.ts":world})+r""";
         build.onLoad({filter:/\/(world|tailoring|batches|village|main)\.ts$/},args=>({
           contents:sources[args.path.split('/').pop()],loader:'ts'
         }))
       }} ,plugin]""")
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/"Saykanda.html"
        code=code.replace('"Saykanda.html"',json.dumps(str(path)))
        run(["node","--input-type=module"],input=code,text=True,check=True)
        package=Path(tmp)/(mode+".zip")
        with ZipFile(package,"w") as f:
            f.write(path,"Saykanda.html")
        run(["python","-u","route_profile.py",str(package)],check=True)
