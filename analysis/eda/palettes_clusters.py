import sys,pickle; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score, adjusted_rand_score
from scipy.spatial.distance import jensenshannon
d=pickle.load(open('/tmp/nb.pkl','rb')); K=80; area=d[K]['area']
A=area.div(area.sum(1).replace(0,1),axis=0)
# lifestyle palettes: mean area distribution over neighbourhoods; JSD between claims; vs category-expected
catA=A.join(P.cat).groupby('cat').mean()
pals={};
for q in QS:
    ids=Y.index[Y[q]==1]; pals[q]=A.loc[ids].mean()
M=pd.DataFrame({q:{r:jensenshannon(pals[q],pals[r]) for r in QS} for q in QS})
# null: random groups of same size
rng=np.random.default_rng(1)
def nullj(n1,n2):
    v=[];idx=A.loc[CODED].values
    for _ in range(60):
        a=idx[rng.choice(len(idx),n1,False)].mean(0);b=idx[rng.choice(len(idx),n2,False)].mean(0);v.append(jensenshannon(a,b))
    return np.mean(v)
pairs=[]
for i,q in enumerate(QS):
    for r in QS[i+1:]:
        n1,n2=int(Y[q].sum()),int(Y[r].sum());pairs.append({'a':q,'b':r,'jsd':M.loc[q,r],'null':nullj(n1,n2),'n1':n1,'n2':n2})
Pr=pd.DataFrame(pairs);Pr['ratio']=Pr.jsd/Pr.null
print(Pr.sort_values('ratio').round(3).to_string(index=False))
# 2 pack-level features for "colour analysis"
pl=pal[pal.coverage>=0.03].copy();pl['w']=pl.coverage/pl.groupby('id').coverage.transform('sum')
f=pl.groupby('id').apply(lambda g:pd.Series({'L':np.average(g.oklab_L,weights=g.w),'C':np.average(g.oklch_C,weights=g.w),
  'warm':np.average(g.oklab_b,weights=g.w)+0.5*np.average(g.oklab_a,weights=g.w),'contrast':np.sqrt(np.average((g.oklab_L-np.average(g.oklab_L,weights=g.w))**2,weights=g.w)),
  'accentC':g.oklch_C.max(),'ncol':(g.coverage>=0.05).sum()}),include_groups=False).reindex(P.index)
Z=(f-f.mean())/f.std()
for k in range(3,9):
    labs=[KMeans(k,n_init=10,random_state=s).fit_predict(Z) for s in range(5)]
    ari=np.mean([adjusted_rand_score(labs[0],l) for l in labs[1:]])
    # bootstrap stability
    bs=[]
    for b in range(5):
        idx=rng.choice(len(Z),len(Z),True);m=KMeans(k,n_init=5,random_state=b).fit(Z.values[idx]);bs.append(adjusted_rand_score(labs[0],m.predict(Z.values)))
    print(k,'sil',round(silhouette_score(Z,labs[0]),3),'seedARI',round(ari,3),'bootARI',round(np.mean(bs),3))
pickle.dump({'pals':pals,'Pr':Pr,'f':f,'A':A},open('/tmp/pc.pkl','wb'))
