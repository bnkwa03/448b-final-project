import sys,pickle; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
from sklearn.cluster import KMeans
from scipy.stats import norm
pc=pickle.load(open('/tmp/pc.pkl','rb')); f=pc['f']; Z=(f-f.mean())/f.std()
km=KMeans(4,n_init=20,random_state=0).fit(Z); lab=pd.Series(km.labels_,index=f.index)
print(pd.DataFrame(km.cluster_centers_,columns=f.columns).round(2))
print(f.groupby(lab).mean().round(3)); print(lab.value_counts())
for k in range(4):
    ids=lab.index[lab==k]; idc=[i for i in ids if i in Y.index]
    cats=P.loc[ids,'cat'].value_counts(normalize=True).head(4).round(2).to_dict()
    sub=Y.loc[idc];ex=EXPQ.loc[idc];br=BRAND.loc[idc];g=pd.concat([sub,ex.add_suffix('_e'),br.rename('b')],axis=1).groupby('b').mean()
    res=[]
    for q in QS:
        kb=g[q].sum();Eb=g[q+'_e'].sum();vb=(g[q+'_e']*(1-g[q+'_e'])).sum();z=(kb-Eb)/np.sqrt(vb);res.append((q,round(sub[q].mean(),2),round(sub[q].mean()/Y[q].mean(),2),round(sub[q].sum()/ex[q].sum(),2),round(2*(1-norm.cdf(abs(z))),4)))
    res=sorted(res,key=lambda r:r[4])
    print('cluster',k,len(ids),cats);print('  ',res[:6])
pickle.dump(lab,open('/tmp/seasons.pkl','wb'))
