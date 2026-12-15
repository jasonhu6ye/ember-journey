import re
parts=[]
for f in ['data.js','icons.js','engine.js','ui.js','save.js']:
    s=open("src/"+f).read()
    s=re.sub(r"^if \(typeof module.*$","",s,flags=re.M)
    parts.append(s)
js='\n'.join(parts)
h=open("src/shell.html").read().replace('/*GAME*/',js)
open('index.html','w').write(h)
open("test.html","w").write(h.replace('boot();','boot();\nwindow.__e=c=>eval(c);'))
print(len(h))
