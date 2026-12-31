"""Rebuild the tiny offline recognition model from Google Quick, Draw! CC BY 4.0 sketches.
Run with Python 3.12, torch 2.8 (CPU), Pillow, numpy. See README.md for details.
"""
import json
import random
import sys
import urllib.request
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from fox import fox_drawing
import torch
from torch import nn

CLASSES = "house car airplane bird butterfly sailboat fish flower cat tree sun star tiger lion fox bear rabbit dog panda elephant giraffe owl hedgehog raccoon".split()
CACHE = Path(sys.argv[1] if len(sys.argv)>1 else '.drawings')
CACHE.mkdir(exist_ok=True)
OUT = Path(__file__).resolve().parents[1] / "public/assets/sketches.bin"
torch.set_num_threads(2)
torch.manual_seed(54)
random.seed(54)


def render(lines):
    im = Image.new("L", (96, 96))
    draw = ImageDraw.Draw(im)
    points = [(x, y) for xs, ys in lines for x, y in zip(xs, ys)]
    w, h = max(x for x, _ in points), max(y for _, y in points)
    size = random.randint(4, 9)
    scale = (86 - size) / max(w, h, 1)
    r = (size - 1) / 2
    for xs, ys in lines:
        pts = [(47.5 + (x-w/2)*scale, 47.5 + (y-h/2)*scale) for x, y in zip(xs, ys)]
        draw.line(pts, 255, size, joint="curve")
        for x,y in (pts[0],pts[-1]):
            draw.ellipse((x-r,y-r,x+r,y+r),255)
    return np.asarray(im.resize((24,24), Image.Resampling.BOX))


def samples(name):
    if name == 'fox':
        return torch.tensor(np.stack([render(fox_drawing()) for _ in range(3600)]),
                            dtype=torch.float32).unsqueeze(1)/255
    file = CACHE/(name+".ndjson")
    if not file.exists():
        url = f'https://storage.googleapis.com/quickdraw_dataset/full/simplified/{name}.ndjson'
        req = urllib.request.Request(url, headers={"Range":"bytes=0-4999999"})
        file.write_bytes(urllib.request.urlopen(req).read(5000000))
    data = []
    for line in file.read_bytes().splitlines()[:-1]:
        item = json.loads(line)
        if item['recognized']:
            data.append(render(item['drawing']))
        if len(data) == 3600:
            break
    print(name,len(data))
    return torch.tensor(np.stack(data),dtype=torch.float32).unsqueeze(1)/255


def split(items, section):
    group = [s[section] for s in items]
    return torch.cat(group), torch.cat([torch.full((len(arr),),i) for i,arr in enumerate(group)])


def build():
    items = [samples(name) for name in CLASSES]
    xt,yt = split(items,slice(250,None))
    xv,yv = split(items,slice(0,250))
    layers = []
    inc = 1
    for out in (12,24,44):
        layers.extend([nn.Conv2d(inc,out,3,padding=1,bias=False),nn.BatchNorm2d(out),nn.ReLU(),nn.MaxPool2d(2)])
        inc=out
    model = nn.Sequential(*layers,nn.Flatten(),nn.Dropout(0.25),nn.Linear(44*3*3,len(CLASSES)))
    model.to(memory_format=torch.channels_last)
    opt = torch.optim.AdamW(model.parameters(),lr=0.005)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(opt,14)
    best = 0.
    for epoch in range(14):
        model.train()
        for idx in torch.randperm(len(xt)).split(192):
            x = xt[idx]
            theta = torch.eye(2,3).repeat(len(idx),1,1) + 0.065 * torch.randn(len(idx),2,3)
            theta[:,0,0] *= torch.where(torch.rand(len(idx))<0.5,-1,1)
            grid = nn.functional.affine_grid(theta,x.size(),align_corners=False)
            x = nn.functional.grid_sample(x,grid,align_corners=False)
            opt.zero_grad()
            loss = nn.functional.cross_entropy(model(x.contiguous(memory_format=torch.channels_last)),yt[idx])
            loss.backward()
            opt.step()
        scheduler.step()
        model.eval()
        with torch.no_grad():
            pred = torch.cat([model(x).argmax(1) for x in xv.split(256)])
            accuracy = (pred==yv).float().mean().item()
            print(epoch+1,accuracy,(pred==yv).float().view(len(CLASSES),-1).mean(1).tolist())
            if accuracy > best:
                best = accuracy
                with OUT.open('wb') as f:
                    for j in (0,4,8,14):
                        layer = model[j] if j==14 else nn.utils.fuse_conv_bn_eval(model[j],model[j+1])
                        for param in (layer.weight,layer.bias):
                            f.write(param.detach().cpu().contiguous().numpy().astype('<f4').tobytes())


if __name__ == "__main__":
    build()
