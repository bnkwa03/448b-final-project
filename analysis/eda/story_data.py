from common import *
import pickle, json, os
from PIL import Image
R='/home/claude/pkgcolor/data/v2/';O='/home/claude/448b-final-project/'
nb=pickle.load(open('/tmp/nb.pkl','rb'))[80];A=nb['area'];NB=nb['nb'].set_index('k');T=nb['tests']
life=pickle.load(open('/tmp/life.pkl','rb'));more=pickle.load(open('/tmp/more.pkl','rb'));SPC=more['C'].set_index('k')
ev=c.set_index('id');P['qs']=ev.reindex(P.index).final_qualities.fillna('');P['ev']=ev.reindex(P.index).evidence.fillna('')
FE={}
def feat(i,h=440):
    s,code=i.split(':');f=f'{R}full/{s}/{code}.jpg';out=f'img/feat/{code}.jpg'
    if not os.path.exists(O+out):
        im=Image.open(f).convert('RGB');mp=f'{R}masks/{s}/{code}.png'
        if P.colour_subset_object_mask.get(i)==True and os.path.exists(mp):
            m=np.array(Image.open(mp).resize(im.size))>127;ys,xs=np.where(m)
            if len(xs):
                pw,ph=im.size[0]*0.05,im.size[1]*0.04
                im=im.crop((max(0,xs.min()-pw),max(0,ys.min()-ph),min(im.size[0],xs.max()+pw),min(im.size[1],ys.max()+ph)))
        im.thumbnail((h*1.2,h),Image.LANCZOS);im.save(O+out,quality=82)
    return out
def pk(i,big=False):
    p=P.loc[i];d={'id':i,'b':str(p.brand) if pd.notna(p.brand) else '','n':str(p.product_name) if pd.notna(p.product_name) else '','c':p['cat'],
      'q':[q for q in p.qs.split(';') if q],'ev':p.ev,'dom':p.dominant_hex}
    if big:d['img']=feat(i)
    return d
def members(k,th=0.08):return list(A.index[A[k]>=th])
KM=nb['km'];CEN=KM.cluster_centers_
PG={i:g for i,g in pal.groupby('id')}
def matched(i,k):
    g=PG[i];d=np.linalg.norm(g[['oklab_L','oklab_a','oklab_b']].values-CEN[k][:3],axis=1);j=d.argmin();return g.hex.iloc[j],float(d[j]),float(g.coverage.iloc[j])
def test(k):
    t=T[T.k==k].set_index('q');return {q:{'k':int(r.k_obs),'n':int(r.n),'s':round(r.share,3),'b':round(r.base,3),'cl':round(r.ctrl_lift,2),'p':float('%.3g'%r.p),'qf':round(r.q_fdr,2)} for q,r in t.iterrows()}
def nbinfo(k):
    ms=members(k);cats=P.loc[ms,'cat'].value_counts()
    sp=SPC.loc[k] if k in SPC.index else None
    return {'k':int(k),'hex':NB.hex[k],'n':len(ms),'brands':int(BRAND[ms].nunique()),'cats':[[c,int(v)] for c,v in cats.items()],
      'spec':None if sp is None else {'top':sp.top,'lift':round(sp.lift,2),'q':round(sp.q,3)},'tests':test(k)}
S={}
# hero
h='obf:0187132005209';g=PG[h].sort_values('rank')
S['hero']=dict(pk(h),pal=[[r.hex,round(r.coverage,4),round(r.oklab_L,3),round(r.oklab_a,3),round(r.oklab_b,3)] for r in g.itertuples()])
# lavender neighbourhood
k=15;L=nbinfo(k);mem=members(k)
feat_ids=['off:0687456283142','off:0888849015771','off:0850009682819','obf:0018787774328','obf:0850056288972','obf:0381519493379','off:8001120970855']
L['members']=[dict(pk(i,i in feat_ids),m=matched(i,k)[0],dd=round(matched(i,k)[1],3),cov=round(float(A.loc[i,k]),2)) for i in sorted(mem,key=lambda i:-A.loc[i,k])]
S['lav']=L
# greens
G=[]
for k,ex in [(54,['obf:3605972076168','obf:8806190718730','off:0613008715267','off:0810137461342']),(19,['off:15360542','off:0888849006656','off:0613302880012','off:0611269000979']),(62,['off:07803802','off:07826502','off:0049000555318','off:04913207']),(63,['off:0817670012321','off:0858135003911','off:0894162002039','off:5034660519683'])]:
    d=nbinfo(k);d['ex']=[pk(i,True) for i in ex];G.append(d)
S['greens']=G
# bios
B={}
for k,q in [(15,'trust'),(32,'tranquility'),(73,'luxury'),(39,'indulgence')]:
    d=nbinfo(k);ms=members(k)
    om=[i for i in sorted(ms,key=lambda i:-A.loc[i,k]) if P.colour_subset_object_mask[i]==True]
    d['ex']=[pk(i) for i in om[:10]]
    B[d['hex']]=d
S['bios']=B
# life ratios used in text
S['life']={q:life[q][['hex','a','b','e','ratio','ratio_e','sure_up','sure_dn']].round(4).to_dict('records') for q in ['luxury','tranquility','indulgence','strength','nostalgia','effectiveness']}
S['odd']={k:pk(i,True) for k,i in [('wb','off:0840023300073'),('emj','obf:0810202750630'),('aveeno','obf:0381371019427'),('native','obf:0812154033298'),('ogx','obf:0052800673779'),('schw','off:5000112666427')]}
S['coher']=json.load(open('/tmp/coher.json'));S['coherA']=json.load(open('/tmp/coher_aisle.json'))
open(O+'data/story.js','w').write('window.STORY='+json.dumps(S,default=lambda o:float(o) if hasattr(o,'__float__') else str(o),separators=(',',':'))+';')
print(json.dumps({k:(v if k!='lav' else {kk:vv for kk,vv in v.items() if kk!='members'}) for k,v in S.items() if k in['lav']},default=str)[:3000])
for gg in G: print(gg['hex'],gg['n'],gg['cats'][:3],gg['spec'])
for h,b in B.items(): print(h,b['n'],b['cats'][:4])

