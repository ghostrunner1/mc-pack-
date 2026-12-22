import zipfile,glob,collections,os,io,gzip,re
R=collections.defaultdict(collections.Counter); inline=collections.Counter()
def scan(z,name):
    for n in z.namelist():
        if n.startswith('META-INF/jarjar/') and n.endswith('.jar'): scan(zipfile.ZipFile(io.BytesIO(z.read(n))),name); continue
        if n.endswith('.nbt') and '/structure' in n:
            d=z.read(n)
            try: d=gzip.decompress(d)
            except Exception: pass
            for m in re.findall(rb'LootTable\x00(.)([a-z0-9_.\-]+:[a-z0-9_./\-]+)',d,re.S): R[name][m[1][:m[0][0]].decode()]+=1
            for m in re.findall(rb'LootTable\x08?..?([a-z0-9_.\-]+:[a-z0-9_./\-]+)',d) if False else []: pass
for j in sorted(glob.glob('/tmp/all/*.jar')): scan(zipfile.ZipFile(j),os.path.basename(j))
for k,c in R.items():
    print('==',k[:45],sum(c.values()),len(c))
    for a,b in c.most_common(22): print('   ',b,a)
