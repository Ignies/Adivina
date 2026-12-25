from PIL import Image
from collections import deque
from io import BytesIO

def clean_sprite(data):
    im=Image.open(BytesIO(data)).convert('RGBA')
    w,h=im.size
    alpha=im.getchannel('A')
    # Remove a cropped-cell grid line only when almost the entire outer row is opaque.
    pix=alpha.load()
    for y in list(range(min(6,h)))+list(range(max(0,h-6),h)):
        if sum(pix[x,y]>32 for x in range(w))>w*.87:
            for x in range(w): pix[x,y]=0
    for x in list(range(min(6,w)))+list(range(max(0,w-6),w)):
        if sum(pix[x,y]>32 for y in range(h))>h*.87:
            for y in range(h): pix[x,y]=0
    raw=bytearray(alpha.tobytes())
    seen=bytearray(w*h)
    components=[]
    for start,a in enumerate(raw):
        if a<=32 or seen[start]: continue
        q=deque([start]); seen[start]=1; comp=[]; edge=False
        while q:
            i=q.popleft(); comp.append(i); x=i%w; y=i//w
            if x<3 or x>=w-3 or y<3 or y>=h-3: edge=True
            for yy in range(max(0,y-1),min(h,y+2)):
                for xx in range(max(0,x-1),min(w,x+2)):
                    j=yy*w+xx
                    if raw[j]>32 and not seen[j]:
                        seen[j]=1; q.append(j)
        components.append((comp,edge))
    if not components: raise ValueError('Blank sprite')
    largest=max(len(c) for c,_ in components)
    # Detached fragments on crop boundaries are removed; floating eyes, bubbles and
    # particles inside the cell remain. Never discard a substantial body component.
    removed=0
    for comp,edge in components:
        if len(comp)<max(8,largest*.0015) or edge and len(comp)<largest*.035:
            for i in comp: raw[i]=0
            removed+=len(comp)
    alpha=Image.frombytes('L',(w,h),bytes(raw))
    im.putalpha(alpha)
    bounds=alpha.point(lambda x:255 if x>32 else 0).getbbox()
    if not bounds: raise ValueError('Empty sprite after cleanup')
    x0,y0,x1,y1=bounds
    im=im.crop((max(0,x0-2),max(0,y0-2),min(w,x1+2),min(h,y1+2)))
    out=BytesIO()
    im.save(out,format='WEBP',lossless=True,method=4)
    return out.getvalue(),removed,im.size
