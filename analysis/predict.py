"""How much does colour give away? 4-option guessing, cross-validated. Pass pool, final claims."""
import pandas as pd, numpy as np, json
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, KFold
R='/home/claude/pkgcolor'
exec(open(f'{R}/analysis/build_findings.py').read().split('def run(mask):')[0])
P=p[p.photo_quality_pass==True].copy(); pl=pal[pal.id.isin(P.index)]
area=pl.groupby(['id','fam']).coverage.sum().unstack(fill_value=0).reindex(index=P.index,columns=FAMS,fill_value=0)
area=area.div(area.sum(1).replace(0,1),axis=0)
lead=pl[pl.role=='dominant'].set_index('id').fam.reindex(P.index)
Xc=pd.concat([area,pd.get_dummies(lead).reindex(columns=FAMS,fill_value=0).add_prefix('lead_'),P[['mean_L','mean_chroma']]],axis=1).astype(float).fillna(0)
cat=P.category; cn=cat.value_counts(); keep=cat.isin(cn[cn>=20].index)
rng=np.random.default_rng(7)
def cv_proba(X,y,classes):
    out=np.zeros((len(y),len(classes)))
    for tr,te in StratifiedKFold(5,shuffle=True,random_state=1).split(X,y):
        m=LogisticRegression(max_iter=3000,C=1.0).fit(X[tr],y[tr]); pr=m.predict_proba(X[te])
        out[te]=pr[:,[list(m.classes_).index(c) for c in classes]]
    return out
def four(proba,truth_idx,cands_fn,trials=20):
    hit=0;tot=0
    for i in range(len(proba)):
        for _ in range(trials):
            opts=cands_fn(i)
            if opts is None: continue
            best=max(opts,key=lambda j:proba[i,j]+rng.random()*1e-9); hit+=best==opts[0]; tot+=1
    return hit/tot
# aisle
Xa=Xc[keep].values; Xa=(Xa-Xa.mean(0))/(Xa.std(0)+1e-9); ya=cat[keep].values; cl=sorted(set(ya)); yi=np.array([cl.index(v) for v in ya])
pa=cv_proba(Xa,ya,cl); freq=np.tile(pd.Series(ya).value_counts(normalize=True).reindex(cl).values,(len(ya),1))
def aopts(i):
    others=[j for j in range(len(cl)) if j!=yi[i]]; return [yi[i]]+list(rng.choice(others,3,replace=False))
res={'aisle':{'chance':0.25,'freq':four(freq,yi,aopts),'color':four(pa,yi,aopts),'n':int(len(ya)),'k':len(cl)}}
# claims
c=pd.read_csv(f'{R}/data/v2/out/claude_claims.csv').fillna('')
c=c[(c.final_qualities!='')&c.id.isin(P.index[keep])].set_index('id')
QS=['naturalness','health','indulgence','trust','effectiveness','excitement','nostalgia','purity','comfort','strength','luxury','sophistication','tranquility','innocence']
Y=pd.DataFrame({q:c.final_qualities.str.split(';').apply(lambda v:q in v) for q in QS})
ids=Y.index; Xq=Xc.loc[ids].values; Xq=(Xq-Xq.mean(0))/(Xq.std(0)+1e-9)
D=pd.get_dummies(cat.loc[ids]).astype(float).values
def per_claim(X):
    out=np.zeros((len(ids),len(QS)))
    for j,q in enumerate(QS):
        y=Y[q].values.astype(int)
        for tr,te in StratifiedKFold(5,shuffle=True,random_state=1).split(X,y):
            m=LogisticRegression(max_iter=3000,C=0.5).fit(X[tr],y[tr]); out[te,j]=m.predict_proba(X[te])[:,1]
    return out
Ym=Y.values
def qopts(i):
    pos=np.where(Ym[i])[0]; neg=np.where(~Ym[i])[0]
    if len(pos)==0 or len(neg)<3: return None
    return [rng.choice(pos)]+list(rng.choice(neg,3,replace=False))
base=np.tile(Ym.mean(0),(len(ids),1))
res['claim']={'chance':0.25,'freq':four(base,None,qopts),'color':four(per_claim(Xq),None,qopts),'aisle':four(per_claim(D),None,qopts),'aisle_color':four(per_claim(np.hstack([D,Xq])),None,qopts),'n':int(len(ids))}
# per-claim discrimination: does colour separate packs with vs without each claim? (AUC, colour only and aisle+colour gain)
from sklearn.metrics import roc_auc_score
pc=per_claim(Xq); pa_=per_claim(D); pac=per_claim(np.hstack([D,Xq]))
res['per_claim']={q:{'n':int(Ym[:,j].sum()),'auc_color':round(roc_auc_score(Ym[:,j],pc[:,j]),3),'auc_aisle':round(roc_auc_score(Ym[:,j],pa_[:,j]),3),'auc_both':round(roc_auc_score(Ym[:,j],pac[:,j]),3)} for j,q in enumerate(QS)}
print(json.dumps(res,indent=1))
json.dump(res,open(f'{R}/analysis/predict.json','w'))
