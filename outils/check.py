import re,subprocess,sys
s=open(sys.argv[1],encoding='utf-8').read()
bl=re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>',s,re.S)
ok=True
for i,b in enumerate(bl):
    open('/tmp/b.js','w').write(b)
    r=subprocess.run(['node','--check','/tmp/b.js'],capture_output=True,text=True)
    if r.returncode: ok=False; print(i,r.stderr[:500])
print(len(bl),'blocs', 'OK' if ok else 'ERREUR')
