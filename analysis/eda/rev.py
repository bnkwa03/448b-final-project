from common import *
pg=pal.copy();pg['f']=[fam(L,np.hypot(a,b),(np.degrees(np.arctan2(b,a))+360)%360) for L,a,b in zip(pg.oklab_L,pg.oklab_a,pg.oklab_b)]
gr=pg[(pg.f=='green')&(pg.coverage>=0.10)].id.unique()
for k in ['Sodas','Yogurts','Teas','Herbal teas','Chips and fries','Face skincare','Energy drinks','Breakfast cereals','Plant based milk alternatives','Biscuits']:
    ids=[i for i in Y.index if P.cat[i]==k];y=Y.loc[ids,'naturalness'];g=pd.Series([i in gr for i in ids],index=ids)
    a=g[y==1].mean();b=g[y==0].mean();print(f"{k:30s} nat {int(y.sum()):3d}/{len(ids)} green|nat {a:.2f} ({int(g[y==1].sum())}) green|not {b:.2f} ({int(g[y==0].sum())})")
ids=list(Y.index);y=Y.loc[ids,'naturalness'];g=pd.Series([i in gr for i in ids],index=ids)
print('all coded nat',int(y.sum()),len(ids),'green|nat',g[y==1].mean().round(3),int(g[y==1].sum()),'green|not',g[y==0].mean().round(3),int(g[y==0].sum()))
print('any green>=10% of all 1410',np.mean([i in gr for i in P.index]).round(3))
