"""Data for the rebuilt explainer (site2/data/explore.js). Pass pool, final claim codes."""
import pandas as pd, numpy as np, json, collections
R='/home/claude/pkgcolor'
exec(open(f'{R}/analysis/build_findings.py').read().split('def run(mask):')[0])
P=p[p.photo_quality_pass==True].copy(); pl=pal[pal.id.isin(P.index)]
P['fam']=pl[pl.role=='dominant'].set_index('id').fam
P['cat']=P.category.str.replace('en:','').str.replace('-',' ').str.replace('_',' ').str.capitalize()
pres=(pl[pl.coverage>=0.10].groupby(['id','fam']).size().unstack(fill_value=0)>0).reindex(index=P.index,columns=FAMS,fill_value=False)
famhex={}
for f in FAMS:
    x=pl[pl.fam==f]; w=x.coverage
    famhex[f]=lab2hex((x.oklab_L*w).sum()/w.sum(),(x.oklab_a*w).sum()/w.sum(),(x.oklab_b*w).sum()/w.sum())
c=pd.read_csv(f'{R}/data/v2/out/claude_claims.csv').fillna('')
c=c[(c.final_qualities!='')&c.id.isin(P.index)]
QS=['naturalness','health','indulgence','trust','effectiveness','excitement','nostalgia','purity','comfort','strength','luxury','sophistication','tranquility','innocence']
Qm=pd.DataFrame({q:c.final_qualities.str.split(';').apply(lambda v:q in v).values for q in QS},index=c.id.values)
ids=Qm.index; X=pres.loc[ids]; cat=P.loc[ids,'cat']; lead=P.loc[ids,'fam']
neu=lead.isin(['white','grey','black']); ch=P.loc[ids,'mean_chroma']; L=P.loc[ids,'mean_L']
r3=lambda v:None if v!=v else round(float(v),3)
claims=[]
for q in QS:
    m=Qm[q]
    claims.append({'q':q,'n':int(m.sum()),'neutral':r3(neu[m].mean()),'neutral0':r3(neu[~m].mean()),'chroma':r3(ch[m].mean()),'chroma0':r3(ch[~m].mean()),'L':r3(L[m].mean()),'L0':r3(L[~m].mean()),
      'fam':{f:{'w':r3(X.loc[m,f].mean()),'wo':r3(X.loc[~m,f].mean()),'k':int(X.loc[m,f].sum())} for f in FAMS}})
F=json.loads(open('/home/claude/site/data/findings.js').read()[len('window.FIND='):-2])['pass']['claims']
within={q:{f:{k:v[k] for k in ('obs','exp','lo','hi','k','clear')} for f,v in F[q]['fam'].items()} for q in QS if q in F}
cn=cat.value_counts(); cats=[x for x in cn.index if cn[x]>=20]
catq={ct:{'n':int(cn[ct]),'q':{q:r3(Qm.loc[cat==ct,q].mean()) for q in QS}} for ct in cats}
bycat={}
for q in QS:
    for ct in cats:
        s=cat==ct; m=Qm.loc[s,q]
        if m.sum()>=5 and (~m).sum()>=5:
            bycat.setdefault(q,{})[ct]={'n1':int(m.sum()),'n0':int((~m).sum()),'w':{f:r3(X.loc[s&Qm[q],f].mean()) for f in FAMS},'wo':{f:r3(X.loc[s&~Qm[q],f].mean()) for f in FAMS}}
combo=Qm.apply(lambda r:'+'.join(q for q in QS if r[q]),axis=1)
combos=[]
for cb,n in combo.value_counts().items():
    if n<20: break
    s=combo==cb
    combos.append({'c':cb,'n':int(n),'lead':{f:r3((lead[s]==f).mean()) for f in FAMS},'pres':{f:r3(X.loc[s,f].mean()) for f in FAMS},'cats':{k:int(v) for k,v in cat[s].value_counts().head(3).items()}})
base={'n':len(ids),'lead':{f:r3((lead==f).mean()) for f in FAMS},'pres':{f:r3(X[f].mean()) for f in FAMS},'neutral':r3(neu.mean()),'chroma':r3(ch.mean()),'L':r3(L.mean())}
packs={i:[ [q for q in QS if Qm.loc[i,q]], [f for f in FAMS if X.loc[i,f]], lead[i] ] for i in ids}
out={'FAMS':FAMS,'famhex':famhex,'QS':QS,'claims':claims,'within':within,'cats':cats,'catq':catq,'bycat':bycat,'combos':combos,'base':base,'packs':packs}
open('/home/claude/site2/data/explore.js','w').write('window.EX='+json.dumps(out,separators=(',',':'))+';\n')
print(len(ids),len(cats),len(combos),sum(len(v) for v in bycat.values()))
