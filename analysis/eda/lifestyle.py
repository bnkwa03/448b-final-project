import sys,pickle; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
d=pickle.load(open('/tmp/nb.pkl','rb')); nb=d[80]['nb']; A=d[80]['area']; A=A.div(A.sum(1).replace(0,1),axis=0)
rng=np.random.default_rng(5)
catA=A.join(P.cat).groupby('cat').mean()
out={}
for q in QS:
    ids=Y.index[Y[q]==1]; rest=Y.index[Y[q]==0]
    a=A.loc[ids].mean(); b=A.loc[rest].mean(); e=catA.loc[P.loc[ids,'cat']].mean()  # aisle-expected
    # brand bootstrap CI for ratio a/b
    br=BRAND.loc[ids]; ub=br.unique(); g=A.loc[ids].groupby(br.values).mean()
    bs=np.array([g.loc[rng.choice(ub,len(ub))].mean().values for _ in range(300)])
    lo=np.percentile(bs,5,axis=0);hi=np.percentile(bs,95,axis=0)
    df=pd.DataFrame({'a':a,'b':b,'e':e,'lo':lo,'hi':hi}).join(nb.set_index('k')[['hex','fam','L','C','h']])
    df['ratio']=(df.a+0.002)/(df.b+0.002); df['ratio_e']=(df.a+0.002)/(df.e+0.002)
    df['sure_up']=df.lo>df.b; df['sure_dn']=df.hi<df.b
    out[q]=df
    up=df[(df.a>=0.01)].sort_values('ratio',ascending=False).head(4); dn=df[df.b>=0.015].sort_values('ratio').head(3)
    print(q,len(ids),'| up',[(r.hex,round(r.a,3),round(r.ratio,2),round(r.ratio_e,2),bool(r.sure_up)) for r in up.itertuples()],'| down',[(r.hex,round(r.b,3),round(r.ratio,2),bool(r.sure_dn)) for r in dn.itertuples()])
pickle.dump(out,open('/tmp/life.pkl','wb'))
