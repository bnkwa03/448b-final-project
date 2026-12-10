import sys; sys.argv=['x']
exec(open('doppel.py').read().split('cat=P.cat; br=BRAND')[0])
cat=P.cat;br=BRAND
P['q']=c.set_index('id').reindex(P.index).final_qualities
# same-category near twins with disjoint claims
res=[]
for i in range(n):
    for j in range(i+1,n):
        a,b=ids[i],ids[j]
        if cat[a]!=cat[b] or br[a]==br[b]: continue
        if np.linalg.norm(lab[a][0]-lab[b][0])>0.05: continue
        dd=dist(a,b)
        if dd<0.03:
            qa=set(str(P.q[a]).split(';'));qb=set(str(P.q[b]).split(';'))
            res.append((dd,len(qa&qb),a,b,cat[a],P.brand[a],P.product_name[a],P.q[a],P.brand[b],P.product_name[b],P.q[b]))
R=pd.DataFrame(res,columns=['d','sh','a','b','cat','ba','na','qa','bb','nb','qb']).sort_values('d')
pd.set_option('display.width',300);pd.set_option('display.max_colwidth',40)
print(R[R.sh==0].head(15).to_string())
# aisle misfits: 10 nearest palettes
import collections
mis=[]
for a in ids:
    ds=sorted((dist(a,b),b) for b in ids if b!=a and br[b]!=br[a])[:10]
    cs=collections.Counter(cat[b] for _,b in ds)
    top,k=cs.most_common(1)[0]
    if cs.get(cat[a],0)==0 and k>=6: mis.append((k,a,cat[a],top,P.brand[a],P.product_name[a]))
for m in sorted(mis,reverse=True)[:15]: print(m)
