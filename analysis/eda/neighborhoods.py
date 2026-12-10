"""Fine-grained colour neighbourhoods: k-means in OKLab on area-weighted pack colours, several resolutions.
Association of each neighbourhood with each claim: raw and category-controlled, brand-collapsed, BH-FDR."""
import sys; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
from sklearn.cluster import KMeans
from scipy.stats import norm
X=pal[pal.coverage>=0.03][['id','oklab_L','oklab_a','oklab_b','coverage']].copy()
out={}
for K in (40,80,160):
    km=KMeans(K,n_init=4,random_state=7).fit(X[['oklab_L','oklab_a','oklab_b']].values,sample_weight=X.coverage.values)
    X['nb']=km.labels_
    area=X.groupby(['id','nb']).coverage.sum().unstack(fill_value=0).reindex(P.index,fill_value=0)
    carry=(area>=0.08)
    rows=[];tests=[]
    for k in range(K):
        ids=carry.index[carry[k]]; idc=[i for i in ids if i in Y.index]
        n=len(idc); nb=BRAND.loc[ids].nunique() if len(ids) else 0
        L,a,b=km.cluster_centers_[k]; C=np.hypot(a,b); h=(np.degrees(np.arctan2(b,a))+360)%360
        r={'k':k,'hex':lab2hex(L,a,b),'L':round(L,3),'C':round(C,3),'h':round(h,1),'fam':fam(L,C,h),'n_all':len(ids),'n':n,'brands':int(nb)}
        cats=P.loc[ids,'cat'].value_counts(normalize=True)
        r['cat_top']=cats.index[0] if len(cats) else '';r['cat_top_share']=round(cats.iloc[0],3) if len(cats) else 0
        ent=-(cats*np.log(cats)).sum() if len(cats) else 0; r['cat_entropy']=round(ent/np.log(P.cat.nunique()),3)
        if n>=15:
            sub=Y.loc[idc];ex=EXPQ.loc[idc];br=BRAND.loc[idc]
            g=pd.concat([sub,ex.add_suffix('_e'),br.rename('b')],axis=1).groupby('b').mean()
            for q in QS:
                k_=sub[q].sum();E=ex[q].sum();kb=g[q].sum();Eb=g[q+'_e'].sum();vb=(g[q+'_e']*(1-g[q+'_e'])).sum()
                z=(kb-Eb)/np.sqrt(vb) if vb>0 else 0; pv=2*(1-norm.cdf(abs(z)))
                tests.append({'k':k,'q':q,'n':n,'brands':len(g),'k_obs':int(k_),'share':k_/n,'base':Y[q].mean(),'raw_lift':(k_/n)/Y[q].mean(),'exp':E,'ctrl_lift':k_/E if E>0 else np.nan,'z':z,'p':pv})
        rows.append(r)
    T=pd.DataFrame(tests);T['q_fdr']=bh(T.p.values)
    out[K]={'nb':pd.DataFrame(rows),'tests':T,'area':area,'km':km}
    sig=T[(T.q_fdr<0.1)&(T.k_obs>=5)]
    print(f'K={K}: neighbourhoods with n>=15: {T.k.nunique()}, tests {len(T)}, FDR<0.1: {len(sig)} (pos {int((sig.z>0).sum())})')
    print(sig.sort_values('z',ascending=False)[['k','q','n','brands','k_obs','share','ctrl_lift','raw_lift','q_fdr']].merge(out[K]['nb'][['k','hex','fam','cat_top','cat_top_share']],on='k').head(25).round(3).to_string(index=False))
    print(sig.sort_values('z')[['k','q','n','k_obs','share','ctrl_lift','q_fdr']].merge(out[K]['nb'][['k','hex','fam','cat_top']],on='k').head(10).round(3).to_string(index=False))
import pickle; pickle.dump({K:{k:v for k,v in d.items()} for K,d in out.items()},open('/tmp/nb.pkl','wb'))
