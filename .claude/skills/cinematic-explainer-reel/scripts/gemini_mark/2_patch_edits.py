import sys, numpy as np, cv2
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
X0,Y0,X1,Y1 = 1366,2581,1482,2698
alpha = np.load(f"{out}/_alpha.npy")
mask = (cv2.dilate((alpha > 0.01).astype(np.uint8), np.ones((7,7),np.uint8)) > 0)
feather = cv2.GaussianBlur(mask.astype(np.float32), (0,0), 2.0)[..., None]
def load(p): return np.asarray(Image.open(p).convert("RGB")).astype(np.float32)
L1 = load(f"{out}/L1.png")                       # already perfectly cleaned
for n in ["L2","L3"]:
    im = load(f"{raw}/{n}.png")
    ring = ~cv2.dilate(mask.astype(np.uint8), np.ones((15,15),np.uint8)).astype(bool)
    diff = np.abs(im[Y0:Y1,X0:X1][ring] - L1[Y0:Y1,X0:X1][ring]).mean()
    print(f"{n}: background difference vs L1 around the star = {diff:.2f} (0-255)")
    box = im[Y0:Y1,X0:X1]
    im[Y0:Y1,X0:X1] = box*(1-feather) + L1[Y0:Y1,X0:X1]*feather
    Image.fromarray(im.round().astype(np.uint8)).save(f"{out}/{n}.png")
# L4: inpaint inside the star mask
im = np.asarray(Image.open(f"{raw}/L4.png").convert("RGB"))
full = np.zeros(im.shape[:2], np.uint8); full[Y0:Y1,X0:X1] = mask.astype(np.uint8)*255
fixed = cv2.inpaint(im, full, 6, cv2.INPAINT_TELEA)
Image.fromarray(fixed).save(f"{out}/L4.png"); print("L4: inpainted")
