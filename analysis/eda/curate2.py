from common import *
import pickle
pd.set_option('display.width',250);pd.set_option('display.max_colwidth',50);pd.set_option('display.max_rows',200)
ev=c.set_index('id')
om=P.colour_subset_object_mask==True
P['q']=ev.reindex(P.index).final_qualities
def row(i):return f"{i} | {P.brand[i]} | {P.product_name[i]} | {P.cat[i]} | dom {P.dominant_hex[i]} C={P.mean_chroma[i]:.3f} chr={P.chromatic_share[i]:.2f} | q={P.q[i]} | ev={ev.evidence.get(i,'')}"
# 1 most colorful in each of the most neutral aisles
for k in ['Protein powders','Yogurts','Deodorant','Hand body lotion']:
    s=P[(P.cat==k)&om].sort_values('chromatic_share',ascending=False)
    print('\n#',k,'median chromatic share',P[P.cat==k].chromatic_share.median().round(2));[print(' ',row(i)) for i in s.index[:3]]
# 2 understated excitement
ex=P[(P.q.fillna('').str.contains('excitement'))&om].sort_values('chromatic_share')
print('\n# understated excitement');[print(' ',row(i)) for i in ex.index[:5]]
# 3 luxury: least conventional (most chromatic), and luxury most plain
lx=P[(P.q.fillna('').str.contains('luxury'))&om].sort_values('chromatic_share',ascending=False)
print('\n# luxury most colorful');[print(' ',row(i)) for i in lx.index[:6]]
print('n luxury',P.q.fillna('').str.contains('luxury').sum())
# 4 tranquility products
tr=P[(P.q.fillna('').str.contains('tranquility'))]
print('\n# tranquility by cat');print(tr.cat.value_counts().head(12))
