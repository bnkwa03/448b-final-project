"""Export data for the redesigned article: data/v5.js"""
import sys,pickle,os; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
d=pickle.load(open('/tmp/nb.pkl','rb')); nb=d[80]['nb']; T=d[80]['tests']
mo=pickle.load(open('/tmp/more.pkl','rb')); C=mo['C']
life=pickle.load(open('/tmp/life.pkl','rb')); pc=pickle.load(open('/tmp/pc.pkl','rb')); f=pc['f']; Pr=pc['Pr']
lab=pickle.load(open('/tmp/seasons.pkl','rb'))
r3=lambda x: None if x is None or (isinstance(x,float) and np.isnan(x)) else round(float(x),3)
# neighbourhoods
N=[]
for r in nb.itertuples():
    t=T[T.k==r.k]; c=C[C.k==r.k]
    o={'k':r.k,'hex':r.hex,'L':r.L,'C':r.C,'h':r.h,'fam':r.fam,'n':int(r.n_all),'coded':int(r.n),'brands':int(r.brands),'catEnt':r.cat_entropy}
    if len(c): c=c.iloc[0]; o.update({'cat':c.top,'catShare':r3(c.top_brand_share),'catLift':r3(c.lift),'catQ':r3(c.q)})
    if len(t): o['claims']={x.q:[r3(x.share),r3(x.ctrl_lift),r3(x.raw_lift),r3(x.p),r3(x.q_fdr)] for x in t.itertuples()}
    N.append(o)
# lifestyle palettes
L={}
for q,df in life.items():
    df=df.reset_index().rename(columns={'index':'k','nb':'k'})
    L[q]={'n':int(Y[q].sum()),'rows':[{'k':int(x.k),'hex':x.hex,'fam':x.fam,'a':r3(x.a),'b':r3(x.b),'e':r3(x.e),'ratio':r3(x.ratio),'ratioE':r3(x.ratio_e),'up':bool(x.sure_up),'dn':bool(x.sure_dn)} for x in df.itertuples()]}
sim=[{'a':x.a,'b':x.b,'ratio':r3(x.ratio)} for x in Pr.itertuples()]
# seasons
names={}
S=[]
for k in range(4):
    ids=lab.index[lab==k]
    S.append({'k':k,'n':len(ids),'feat':{c:r3(f.loc[ids,c].mean()) for c in f.columns},'cats':{a:int(b) for a,b in P.loc[ids,'cat'].value_counts().head(5).items()}})
packs={i:{'s':int(lab[i]),'L':r3(f.L[i]),'C':r3(f.C[i]),'warm':r3(f.warm[i]),'con':r3(f.contrast[i]),'nc':int(f.ncol[i])} for i in f.index}
models=json.load(open(f'{R}/analysis/eda/models2.json'))
out={'nb':N,'life':L,'sim':sim,'seasons':S,'packs':packs,'models':models,'QS':QS,'catExp':{c:{q:r3(v) for q,v in row.items()} for c,row in catY.iterrows()},'base':{q:r3(Y[q].mean()) for q in QS},'nCoded':int(len(Y))}
open('/home/claude/448b-final-project/data/v5.js','w').write('window.V5='+json.dumps(out,separators=(',',':'))+';\n')
print('ok',len(N),os.path.getsize('/home/claude/448b-final-project/data/v5.js') if False else '')
