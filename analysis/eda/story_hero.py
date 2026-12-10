import numpy as np, pandas as pd
from PIL import Image
R='/home/claude/pkgcolor/data/v2/';O='/home/claude/448b-final-project/img/feat/'
def oklab(rgb):
    c=rgb/255.;c=np.where(c<=0.04045,c/12.92,((c+0.055)/1.055)**2.4)
    M1=np.array([[0.4122214708,0.5363325363,0.0514459929],[0.2119034982,0.6806995451,0.1073969566],[0.0883024619,0.2817188376,0.6299787005]])
    lms=np.cbrt(c@M1.T)
    M2=np.array([[0.2104542553,0.793617785,-0.0040720468],[1.9779984951,-2.428592205,0.4505937099],[0.0259040371,0.7827717662,-0.808675766]])
    return lms@M2.T
im=Image.open(R+'full/obf/0187132005209.jpg').convert('RGB')
W,H=380,1029  # display res
im=im.resize((W,H),Image.LANCZOS);im.save(O+'hero.jpg',quality=86)
m=np.array(Image.open(R+'masks/obf/0187132005209.png').resize((W,H),Image.BILINEAR))>127
pal=pd.read_csv(R+'out/palettes_long.csv');pal=pal[pal.id=='obf:0187132005209'].sort_values('rank')
P=pal[['oklab_L','oklab_a','oklab_b']].values
lab=oklab(np.array(im).reshape(-1,3).astype(float)).reshape(H,W,3)
d=np.linalg.norm(lab[:,:,None,:]-P[None,None,:,:],axis=3);a=d.argmin(2)
for i,r in enumerate(pal.itertuples()):
    if i>=5:break
    hx=r.hex;rgb=tuple(int(hx[k:k+2],16) for k in (1,3,5))
    sel=(a==i)&m
    out=np.zeros((H,W,4),np.uint8);out[sel]=(*rgb,255)
    Image.fromarray(out).save(O+f'hero_c{i}.png',optimize=True)
    print(hx,r.coverage,sel.sum()/m.sum())
