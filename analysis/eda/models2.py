"""Extended predictive comparison with brand-grouped 5-fold CV. Four-option accuracy (as on the page) and macro AUC."""
import sys,pickle; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold
from sklearn.metrics import roc_auc_score
d=pickle.load(open('/tmp/nb.pkl','rb')); pc=pickle.load(open('/tmp/pc.pkl','rb')); f=pc['f']
cn=P.cat.value_counts(); keep=P.index[P.cat.isin(cn[cn>=20].index)]
ids=[i for i in keep if i in Y.index]
pl=pal.copy(); pl['fam']=[fam(L,C,h) for L,C,h in zip(pl.oklab_L,pl.oklch_C,pl.oklch_h)]
famA=pl.groupby(['id','fam']).coverage.sum().unstack(fill_value=0).reindex(columns=FAMS,fill_value=0)
famA=famA.div(famA.sum(1),axis=0)
lead=pl[pl.role=='dominant'].set_index('id').fam
F_family=pd.concat([famA,pd.get_dummies(lead).reindex(columns=FAMS,fill_value=0).add_prefix('lead_'),P[['mean_L','mean_chroma']]],axis=1).astype(float).fillna(0)
A80=d[80]['area'];A80=A80.div(A80.sum(1).replace(0,1),axis=0)
A160=d[160]['area'];A160=A160.div(A160.sum(1).replace(0,1),axis=0)
F_fine=A80
F_pal=pd.concat([A80,f],axis=1)  # proportions + palette structure (lightness, chroma, warmth, contrast, accent, number of colours)
D=pd.get_dummies(P.cat).astype(float)
def S(M):
    M=M.reindex(ids).fillna(0).values.astype(float); s=M.std(0); s[s==0]=1; return (M-M.mean(0))/s
feats={'family':S(F_family),'fine80':S(F_fine),'fine160':S(A160),'palette':S(F_pal),'cat':D.reindex(ids).values,'cat+fine':np.hstack([D.reindex(ids).values,S(F_fine)]),'cat+palette':np.hstack([D.reindex(ids).values,S(F_pal)])}
groups=BRAND.reindex(ids).values; Ym=Y.loc[ids].values.astype(bool); rng=np.random.default_rng(7)
def cvprob(X,C=0.3):
    out=np.zeros(Ym.shape)
    for tr,te in GroupKFold(5).split(X,groups=groups):
        for j in range(len(QS)):
            y=Ym[tr,j]
            if y.sum()<3: out[te,j]=y.mean();continue
            m=LogisticRegression(max_iter=4000,C=C).fit(X[tr],y);out[te,j]=m.predict_proba(X[te])[:,1]
    return out
def four(pr):
    hit=tot=0
    for i in range(len(pr)):
        pos=np.where(Ym[i])[0];neg=np.where(~Ym[i])[0]
        if not len(pos) or len(neg)<3: continue
        for _ in range(20):
            o=[rng.choice(pos)]+list(rng.choice(neg,3,False));hit+=max(o,key=lambda j:pr[i,j]+rng.random()*1e-9)==o[0];tot+=1
    return hit/tot
def auc(pr): return np.mean([roc_auc_score(Ym[:,j],pr[:,j]) for j in range(len(QS)) if Ym[:,j].sum()>=30])
res={}
base=np.tile(Ym.mean(0),(len(ids),1)); res['freq']={'four':four(base),'auc':0.5}
for k,X in feats.items():
    pr=cvprob(X); res[k]={'four':four(pr),'auc':auc(pr)}; print(k,{a:round(b,3) for a,b in res[k].items()},flush=True)
# aisle prediction from colour with brand-grouped CV
yc=P.cat.reindex(keep).values; cls=sorted(set(yc)); yi=np.array([cls.index(v) for v in yc]); gk=BRAND.reindex(keep).values
def aisle(X):
    pr=np.zeros((len(yc),len(cls)))
    for tr,te in GroupKFold(5).split(X,groups=gk):
        m=LogisticRegression(max_iter=4000,C=0.3).fit(X[tr],yi[tr]);pr[te][:,:]=0;pp=m.predict_proba(X[te]);pr[np.ix_(te,m.classes_)]=pp
    hit=tot=0
    for i in range(len(yc)):
        for _ in range(20):
            o=[yi[i]]+list(rng.choice([j for j in range(len(cls)) if j!=yi[i]],3,False));hit+=max(o,key=lambda j:pr[i,j]+rng.random()*1e-9)==o[0];tot+=1
    return hit/tot
def SA(M):
    M=M.reindex(keep).fillna(0).values.astype(float); s=M.std(0); s[s==0]=1; return (M-M.mean(0))/s
fr=pd.Series(yc).value_counts(normalize=True).reindex(cls).values
hit=tot=0
for i in range(len(yc)):
    for _ in range(20):
        o=[yi[i]]+list(rng.choice([j for j in range(len(cls)) if j!=yi[i]],3,False));hit+=max(o,key=lambda j:fr[j]+rng.random()*1e-9)==o[0];tot+=1
res['aisle']={'freq':hit/tot,'family':aisle(SA(F_family)),'fine80':aisle(SA(F_fine)),'palette':aisle(SA(F_pal)),'n':len(yc)}
res['n_claims']=len(ids)
print(json.dumps(res,indent=1,default=float))
json.dump(res,open(f'{R}/analysis/eda/models2.json','w'),default=float,indent=1)
