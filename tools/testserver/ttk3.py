exec(open('/tmp/ttk.py').read())
cap={1:(8,0),2:(11,0),3:(14,12),4:(16,0)}
pick={1:['glock_17','m1911','m870','kar98'],2:['ump45','ak47','m1014','m700'],3:['hk416d','m4a1','scar_h','m249','svd'],4:['m4a1','scar_h','pkm','aa12','hcar','ai_awp','m107']}
for e,hs in {1:(24,30,36),2:(24,36,42),3:(24,40,48),4:(24,50,60)}.items():
    for hp in hs: print('Э',e,'HP',hp,{D[g]['n'][:18]:f"{shots(g,*cap[e],False,hp)}/{shots(g,*cap[e],True,hp)} {((shots(g,*cap[e],False,hp)-1)*60/D[g]['rpm']):.1f}с" for g in pick[e]})
