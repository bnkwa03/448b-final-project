from common import *
import json
pl=pal.sort_values(['id','coverage'],ascending=[True,False]).groupby('id').head(4)
lab={i:g[['oklab_L','oklab_a','oklab_b']].values for i,g in pl.groupby('id')}; w={i:(g.coverage/g.coverage.sum()).values for i,g in pl.groupby('id')}
def dist(a,b):
    D=np.linalg.norm(lab[a][:,None,:]-lab[b][None,:,:],axis=2);return 0.5*((w[a]*D.min(1)).sum()+(w[b]*D.min(0)).sum())
rng=np.random.default_rng(7);ids=[i for i in Y.index if i in lab]
def md(g,n=3000):
    g=list(g);return float(np.mean([dist(*rng.choice(g,2,False)) for _ in range(n)]))
out={}
for q in []:
    g=[i for i in ids if Y.loc[i,q]==1]
    if len(g)>=30: out[q]=md(g)
cats=P.loc[ids,'cat'].value_counts();cats=cats[cats>=20].index
ac=[0]#([i for i in ids if P.cat[i]==k],800) for k in cats]

#print(json.dumps({k:round(v,4) for k,v in out.items()},indent=0))
#json.dump(out,open('/tmp/coher.json','w'))
for n in [30,57,64,105,165]:
    vals=[md(rng.choice(ids,n,False),300) for _ in range(150)]
    print(n,np.percentile(vals,[5,95]).round(4))
