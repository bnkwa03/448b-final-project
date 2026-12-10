import sys,pickle; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
om=P.colour_subset_object_mask==True
ids=[i for i in P.index[om] if i in Y.index]
pl=pal[pal.id.isin(ids)].sort_values(['id','coverage'],ascending=[True,False]).groupby('id').head(4)
lab={i:g[['oklab_L','oklab_a','oklab_b']].values for i,g in pl.groupby('id')}; w={i:(g.coverage/g.coverage.sum()).values for i,g in pl.groupby('id')}
ids=[i for i in ids if i in lab]; n=len(ids)
def dist(a,b):
    D=np.linalg.norm(lab[a][:,None,:]-lab[b][None,:,:],axis=2)
    return 0.5*((w[a]*D.min(1)).sum()+(w[b]*D.min(0)).sum())
cat=P.cat; br=BRAND
res=[]
for i in range(n):
    for j in range(i+1,n):
        a,b=ids[i],ids[j]
        if cat[a]==cat[b] or br[a]==br[b]: continue
        # quick prefilter on dominant
        if np.linalg.norm(lab[a][0]-lab[b][0])>0.06: continue
        res.append((dist(a,b),a,b))
res.sort()
out=[]
for dd,a,b in res[:400]:
    qa=set(Y.columns[Y.loc[a]==1]);qb=set(Y.columns[Y.loc[b]==1]);jac=len(qa&qb)/len(qa|qb) if qa|qb else 0
    out.append({'d':round(dd,4),'a':a,'b':b,'ca':cat[a],'cb':cat[b],'qa':sorted(qa),'qb':sorted(qb),'jac':round(jac,2),'na':P.product_name[a],'nb':P.product_name[b],'ba':P.brand[a],'bb':P.brand[b]})
O=pd.DataFrame(out)
print(len(res),'candidate pairs');print(O.head(30)[['d','ca','cb','na','nb','qa','qb','jac']].to_string(index=False))
# null jaccard: random cross-category pairs
rng=np.random.default_rng(3);js=[]
for _ in range(5000):
    a,b=rng.choice(ids,2,False)
    if cat[a]==cat[b]: continue
    qa=set(Y.columns[Y.loc[a]==1]);qb=set(Y.columns[Y.loc[b]==1]);js.append(len(qa&qb)/len(qa|qb) if qa|qb else 0)
print('mean jaccard top100 doppels',O.head(100).jac.mean().round(3),'random cross-cat',np.mean(js).round(3))
O.to_csv('/tmp/doppel.csv',index=False)
