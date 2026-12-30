"""How many days does a test need? Made-up diaries, held against all 21,252 birthdays, as src/core/score.ts does it.

    python3 tools/power.py

For each length: how often a diary gets into the best twentieth, and the best hundredth. Three kinds have nothing to do with
the waves: a tossed coin, good and bad spells, and one mood for all three answers. For the others the waves are right 60, 65
or 75 times in a hundred. A quarter of the answers are "about the same". Needs numpy.
"""
import numpy as np

rng=np.random.default_rng(1); W=(23,28,33)
def side(p):
    r=np.arange(p); s=np.sin(2*np.pi*r/p); s[np.abs(s)<1e-9]=0; o=np.sign(s).astype(int); o[(p+1)//2]=0; o[0]=0; return o
S=[side(p) for p in W]
def rank(ans,ph):                      # ans: 3 x n of -1 0 1. share of the 21,252 birthdays that fit at least as well
    n=ans.shape[1]; t=np.arange(n); sc=[]
    for w,p in enumerate(W): sc.append(np.array([(ans[w]*S[w][(t+k)%p]).sum() for k in range(p)]))
    tot=sc[0][:,None,None]+sc[1][None,:,None]+sc[2][None,None,:]
    return (tot>=tot[ph]).mean()
def diary(n,ph,q,kind):
    t=np.arange(n); a=np.zeros((3,n),int)
    for w,p in enumerate(W):
        if kind=="coin": x=rng.choice([-1,1],n)
        elif kind=="moody":                # good and bad spells that have nothing to do with the waves, and mostly good days
            z=np.zeros(n); 
            for i in range(1,n): z[i]=.85*z[i-1]+rng.normal()
            x=np.where(z>-0.5,1,-1)
        elif kind=="one":  # one common mood in all three answers
            if w==0:
                z=np.zeros(n)
                for i in range(1,n): z[i]=.8*z[i-1]+rng.normal()
            x=np.where(z+rng.normal(size=n)*.7>0,1,-1)
        else:
            s=S[w][(t+ph[w])%p]; x=np.where(rng.random(n)<q,s,-s); x[s==0]=rng.choice([-1,1],(s==0).sum())
        x[rng.random(n)<.25]=0          # 'the same as usual'
        a[w]=x
    return a
N=400
for n in (28,33,56,66,84,99):
    row=[]
    for kind,q in (("coin",0),("moody",0),("one",0),("wave",.6),("wave",.65),("wave",.75)):
        r=[]
        for _ in range(N):
            ph=tuple(rng.integers(0,p) for p in W); r.append(rank(diary(n,ph,q,kind),ph))
        r=np.array(r); row.append(f"{kind}{q or ''}: {np.mean(r<=.05):.2f}/{np.mean(r<=.01):.2f}")
    print(n,*row)
