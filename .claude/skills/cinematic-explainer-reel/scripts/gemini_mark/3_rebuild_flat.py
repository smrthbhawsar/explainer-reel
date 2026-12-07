import sys, numpy as np, cv2
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
X0,Y0,X1,Y1 = 1336,2552,1536,2752          # wider box for a stable fit
alpha = np.load(f"{out}/_alpha.npy")
m = np.zeros((Y1-Y0, X1-X0), bool)
m[2581-Y0:2698-Y0, 1366-X0:1482-X0] = cv2.dilate((alpha>0.01).astype(np.uint8), np.ones((9,9),np.uint8)) > 0
im = np.asarray(Image.open(f"{raw}/L4.png").convert("RGB")).astype(np.float64)
box = im[Y0:Y1, X0:X1]
yy, xx = np.mgrid[0:box.shape[0], 0:box.shape[1]]
lum = box.mean(2)
known = ~m
# two flat regions: split known pixels by brightness (k=2 on luminance)
t = np.median(lum[known]); 
for _ in range(10):
    t = 0.5*(lum[known & (lum>t)].mean() + lum[known & (lum<=t)].mean())
side = (lum > t)
# fit the separating line a*x + b*y + c = 0 with least squares on +1/-1 labels (known pixels)
A = np.c_[xx[known], yy[known], np.ones(known.sum())]
w, *_ = np.linalg.lstsq(A, np.where(side[known], 1.0, -1.0), rcond=None)
d = (w[0]*xx + w[1]*yy + w[2]) / np.hypot(w[0], w[1])     # signed distance in px
# colour of each side = plane fit over its known pixels (keeps any gentle gradient)
fill = np.zeros_like(box)
for s, sel in ((1, d > 0), (-1, d <= 0)):
    k = known & sel & (np.abs(d) > 2)
    P = np.c_[xx[k], yy[k], np.ones(k.sum())]
    for c in range(3):
        cf, *_ = np.linalg.lstsq(P, box[...,c][k], rcond=None)
        plane = cf[0]*xx + cf[1]*yy + cf[2]
        fill[...,c] = np.where(sel, plane, fill[...,c])
# antialias across the line (~1px), then paste only inside the mask with a soft edge
hi = np.where((d>0)[...,None], fill, 0); 
wgt = np.clip(0.5 + d, 0, 1)[...,None]
fa = np.zeros_like(box)
for c in range(3):
    pos = fill[...,c]
fa = fill  # planes already split by side
feather = cv2.GaussianBlur(m.astype(np.float32), (0,0), 1.2)[...,None]
box[:] = box*(1-feather) + fa*feather
im[Y0:Y1, X0:X1] = box
Image.fromarray(np.clip(im,0,255).round().astype(np.uint8)).save(f"{out}/L4.png")
print("line normal", np.round(w[:2]/np.hypot(*w[:2]),3))
