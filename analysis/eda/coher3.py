exec(open('coher2.py').read().split("out={'all'")[0])
cats=P.loc[ids,'cat'].value_counts();cats=cats[cats>=20]
res={}
for k,n in cats.items():
    g=[i for i in ids if P.cat[i]==k];v=md(g,1500);nul=[md(rng.choice(ids,len(g),False),300) for _ in range(150)]
    res[k]={'n':int(n),'d':round(v,4),'lo':round(float(np.percentile(nul,5)),4),'hi':round(float(np.percentile(nul,95)),4)}
    print(k,res[k],'TIGHT' if v<res[k]['lo'] else '')
json.dump(res,open('/tmp/coher_aisle.json','w'))
