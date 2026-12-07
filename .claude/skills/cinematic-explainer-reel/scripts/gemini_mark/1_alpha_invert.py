import sys, numpy as np
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
X0,Y0,X1,Y1 = 1366,2581,1482,2698          # box around the star (+10px margin)
def load(n): return np.asarray(Image.open(f"{raw}/{n}.png").convert("RGB")).astype(np.float64)
# 1) alpha mask from P1: background there is a smooth dark gradient -> fit a plane per channel on the ring
p = load("P1")[Y0:Y1, X0:X1]
h, w, _ = p.shape
yy, xx = np.mgrid[0:h, 0:w]
ring = (xx < 8) | (xx >= w-8) | (yy < 8) | (yy >= h-8)
A = np.c_[xx[ring], yy[ring], np.ones(ring.sum())]
bg = np.zeros_like(p)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, p[...,c][ring], rcond=None)
    bg[...,c] = coef[0]*xx + coef[1]*yy + coef[2]
alpha = ((p - bg) / (255.0 - bg)).mean(axis=2)
alpha = np.clip(alpha, 0, 1); alpha[alpha < 0.02] = 0
print("alpha max %.3f  pixels>0: %d" % (alpha.max(), (alpha > 0).sum()))
np.save(f"{out}/_alpha.npy", alpha)
# 2) invert the white blend on every scene:  obs = bg*(1-a) + 255*a  ->  bg = (obs - 255a)/(1-a)
PASSES = {"L2": 2, "L3": 2, "L4": 2}
for n in ["L1","L2","L3","L4","P1"]:
    im = load(n)
    r = im[Y0:Y1, X0:X1]
    a = alpha[..., None]
    fixed = r
    for _ in range(PASSES.get(n, 1)):   # edits of an already-stamped image carry two stacked stars
        fixed = np.clip((fixed - 255*a) / np.maximum(1 - a, 1e-3), 0, 255)
    im[Y0:Y1, X0:X1] = fixed
    Image.fromarray(im.round().astype(np.uint8)).save(f"{out}/{n}.png")
    print(n, "cleaned")
