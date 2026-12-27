import ast,pathlib,subprocess,concurrent.futures,json,time
text=pathlib.Path('tools/verify.py').read_text();tree=ast.parse(text)
names=None
for n in ast.walk(tree):
 if isinstance(n,ast.Assign) and any(isinstance(x,ast.Name) and x.id=='browsers' for x in n.targets) and isinstance(n.value,ast.ListComp):
  names=ast.literal_eval(n.value.generators[0].iter);break
root=pathlib.Path('/workspace/audit-evidence/browsers');root.mkdir(exist_ok=True)
def run(name):
 start=time.time();p=subprocess.run(['node','tests/'+name+'.test.mjs'],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True);(root/(name+'.log')).write_text(p.stdout);r={'name':name,'exit':p.returncode,'seconds':time.time()-start};print(json.dumps(r),flush=True);return r
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:r=list(ex.map(run,names))
(root/'results.json').write_text(json.dumps(r,indent=2))
