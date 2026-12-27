import subprocess,json,hashlib,pathlib,collections,platform
root=pathlib.Path.cwd(); files=subprocess.check_output(['git','ls-files','-z']).decode().split('\0')[:-1]
out={'sha':subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),'status':subprocess.check_output(['git','status','--porcelain']).decode(),'files':len(files),'extensions':dict(collections.Counter(pathlib.Path(p).suffix for p in files)),'releaseSha256':hashlib.sha256((root/'index.html').read_bytes()).hexdigest(),'versions':{c:subprocess.getoutput(c) for c in ['node -v','npm -v','python3 --version','uname -a','npm ls --depth=0']}}
pathlib.Path('/workspace/audit-evidence/baseline.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
