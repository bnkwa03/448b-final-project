exec(open('coher.py').read().split('def md')[0])
def md(g,n):
    g=list(g);return float(np.mean([dist(*rng.choice(g,2,False)) for _ in range(n)]))
out={'all':md(ids,4000)}
for q in Y.columns:
    g=[i for i in ids if Y.loc[i,q]==1]
    if len(g)<30: continue
    v=md(g,3000);nul=[md(rng.choice(ids,len(g),False),300) for _ in range(150)]
    out[q]={'n':len(g),'d':round(v,4),'lo':round(float(np.percentile(nul,5)),4),'hi':round(float(np.percentile(nul,95)),4)}
    print(q,out[q])
json.dump(out,open('/tmp/coher.json','w'))
