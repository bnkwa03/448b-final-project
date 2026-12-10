import pandas as pd, numpy as np, json
R='/home/claude/pkgcolor'
p=pd.read_csv(f'{R}/data/v2/out/products.csv',low_memory=False).drop_duplicates('id').set_index('id')
P=p[p.photo_quality_pass==True].copy()
pal=pd.read_csv(f'{R}/data/v2/out/palettes_long.csv'); pal=pal[pal.id.isin(P.index)].copy()
P['cat']=P.category.str.replace('en:','').str.replace('-',' ').str.replace('_',' ').str.capitalize()
c=pd.read_csv(f'{R}/data/v2/out/claude_claims.csv').fillna('')
c=c[c.id.isin(P.index)]
QS=['naturalness','health','indulgence','trust','effectiveness','excitement','nostalgia','purity','comfort','strength','luxury','sophistication','tranquility','innocence']
coded=c[c.final_qualities!=''].set_index('id')
Y=pd.DataFrame({q:coded.final_qualities.str.split(';').apply(lambda v:q in v) for q in QS}).astype(int)
CODED=Y.index
FAMS=['white','grey','black','brown','red','orange','yellow','green','teal','blue','purple','pink']
def fam(L,C,h):
    if C<0.03: return 'white' if L>0.85 else ('black' if L<0.3 else 'grey')
    if 20<=h<95 and L<0.55: return 'brown'
    if h>=350 or h<40: return 'pink' if L>0.75 else 'red'
    if h<75: return 'orange'
    if h<120: return 'yellow'
    if h<170: return 'green'
    if h<220: return 'teal'
    if h<290: return 'blue'
    if h<330: return 'purple'
    return 'pink'
def lab2hex(L,a,b):
    l=(L+0.3963377774*a+0.2158037573*b)**3;m=(L-0.1055613458*a-0.0638541728*b)**3;s=(L-0.0894841775*a-1.291485548*b)**3
    rgb=[4.0767416621*l-3.3077115913*m+0.2309699292*s,-1.2684380046*l+2.6097574011*m-0.3413193965*s,-0.0041960863*l-0.7034186147*m+1.707614701*s]
    g=lambda x: round(max(0,min(1,12.92*x if x<=0.0031308 else 1.055*x**(1/2.4)-0.055))*255)
    return '#%02X%02X%02X'%tuple(g(x) for x in rgb)
# category base rates for claims (coded packs)
catY=Y.join(P.cat).groupby('cat')[QS].mean()
EXP=P.loc[CODED,'cat'].map(lambda k:None).to_frame()  # placeholder
EXPQ=pd.DataFrame(catY.loc[P.loc[CODED,'cat']].values,index=CODED,columns=QS)
BRAND=P.brand_norm.fillna(P.index.to_series())
def bh(pv):
    pv=np.asarray(pv);n=len(pv);o=np.argsort(pv);q=np.empty(n);prev=1
    for r,i in list(enumerate(o))[::-1]:
        prev=min(prev,pv[i]*n/(r+1));q[i]=prev
    return q
