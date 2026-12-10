import sys,pickle,re,collections; sys.path.insert(0,'/home/claude/pkgcolor/analysis/eda')
from common import *
from scipy.stats import norm, binomtest
d=pickle.load(open('/tmp/nb.pkl','rb')); K=80; nb=d[K]['nb']; area=d[K]['area']; carry=area>=0.08
# 1 category specificity per neighbourhood, brand-collapsed binomial vs category prevalence
catp=P.cat.value_counts(normalize=True); rows=[]
for k in range(K):
    ids=carry.index[carry[k]]
    if len(ids)<15: continue
    cc=P.loc[ids].groupby('cat').brand_norm.nunique(); nb_=BRAND.loc[ids].nunique()
    top=cc.idxmax(); kb=cc.max(); pv=binomtest(int(kb),int(nb_),catp[top],alternative='greater').pvalue
    rows.append({'k':k,'n':len(ids),'brands':nb_,'top':top,'top_brand_share':kb/nb_,'prev':catp[top],'lift':(kb/nb_)/catp[top],'p':pv})
C=pd.DataFrame(rows);C['q']=bh(C.p.values);C=C.merge(nb[['k','hex','fam','cat_entropy','L','C','h']],on='k')
print('category-specific shades FDR<.05:',int((C.q<.05).sum()),'of',len(C))
print(C.sort_values('lift',ascending=False).head(12).round(3).to_string(index=False))
print('most cross-industry:');print(C.sort_values('cat_entropy',ascending=False).head(6)[['k','hex','fam','n','cat_entropy','top','top_brand_share']].round(3).to_string(index=False))
# 2 words per neighbourhood (claims + names + front text), brand-collapsed presence, log-odds with prior
T={}
for l in open(f'{R}/data/v2/out/marketing_text.jsonl'):
    o=json.loads(l)
    if o['id'] in P.index:
        ci=o['classifier_input'];txt=' '.join([ci.get('product_name',''),' '.join(ci.get('claims',[])),ci.get('generic_name',''),ci.get('front_text','')]).lower()
        T[o['id']]=set(w for w in re.findall(r'[a-z]{4,}',txt))
stop=set('with from your this that free gluten made more than each contains ingredients product size flavor flavored natural naturally'.split())
docfreq=collections.Counter(w for s in T.values() for w in s)
words=[w for w,c in docfreq.items() if c>=15 and w not in stop]
W=pd.DataFrame({w:[w in T.get(i,set()) for i in P.index] for w in words},index=P.index)
wr=[]
for k in range(K):
    ids=carry.index[carry[k]]
    if len(ids)<15: continue
    sub=W.loc[ids]; br=BRAND.loc[ids]; g=sub.groupby(br.values).max(); nb_=len(g); base=W.groupby(BRAND.values).max().mean()
    for w in words:
        kb=g[w].sum()
        if kb<5: continue
        pv=binomtest(int(kb),nb_,base[w],alternative='greater').pvalue
        wr.append({'k':k,'w':w,'kb':int(kb),'nb':nb_,'share':kb/nb_,'base':base[w],'lift':(kb/nb_)/base[w],'p':pv})
Wd=pd.DataFrame(wr);Wd['q']=bh(Wd.p.values);sw=Wd[Wd.q<.05].merge(nb[['k','hex','fam']],on='k')
print('word-shade FDR<.05:',len(sw),'shades',sw.k.nunique())
print(sw.sort_values('lift',ascending=False).groupby('k').head(3).sort_values('k').round(3).to_string(index=False))
pickle.dump({'C':C,'Wd':Wd,'words':words},open('/tmp/more.pkl','wb'))
