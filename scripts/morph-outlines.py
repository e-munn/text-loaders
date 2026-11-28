"""Generate Geist Bold glyph contours for reusable letter → dot morphing.
Requires fonttools. The bundled font is licensed under OFL (public/fonts/OFL.txt).
"""
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from pathlib import Path
import json, math
font=TTFont('public/fonts/Geist-Bold.ttf'); glyphs=font.getGlyphSet(); cmap=font.getBestCmap(); scale=100/font['head'].unitsPerEm
class Pen(BasePen):
    def __init__(self): super().__init__(glyphs); self.contours=[]; self.points=[]
    def _moveTo(self,p): self.points=[p]
    def _lineTo(self,p): self.points.append(p)
    def _curveToOne(self,a,b,c):
        p=self.points[-1]
        for j in range(1,17):
            t=j/16;u=1-t; self.points.append(tuple(u**3*p[k]+3*u*u*t*a[k]+3*u*t*t*b[k]+t**3*c[k] for k in (0,1)))
    def _qCurveToOne(self,a,b):
        p=self.points[-1]
        for j in range(1,17):
            t=j/16;u=1-t; self.points.append(tuple(u*u*p[k]+2*u*t*a[k]+t*t*b[k] for k in (0,1)))
    def _closePath(self): self.contours.append(self.points);self.points=[]
    def _endPath(self): self._closePath()
def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
def sample(p,n=96):
    segments=[math.dist(p[i],p[(i+1)%len(p)]) for i in range(len(p))];total=sum(segments);out=[]
    for j in range(n):
        target=j*total/n;i=0
        while target>segments[i] and i<len(p)-1: target-=segments[i];i+=1
        t=target/segments[i] if segments[i] else 0;a=p[i];b=p[(i+1)%len(p)];out.append([a[k]+(b[k]-a[k])*t for k in (0,1)])
    return out
# Printable ASCII plus common Latin accents and punctuation. Keep outlines local
# so consuming apps need neither a font download nor a font parser at runtime.
characters = [chr(i) for i in range(32, 256) if i in cmap] + list("…–—‘’“”")
out = {}
for char in dict.fromkeys(characters):
    if ord(char) not in cmap: continue
    name = cmap[ord(char)]; pen = Pen(); glyphs[name].draw(pen)
    contours = [[[x*scale, 100-y*scale] for x,y in contour] for contour in pen.contours]
    outer = max(range(len(contours)), key=lambda i:abs(area(contours[i]))) if contours else -1
    out[char] = {"advance": round(font['hmtx'][name][0]*scale, 3), "parts": [
        {"points": [[round(x,3), round(y,3)] for x,y in sample(points)],
         "outer": index == outer, "direction": 1 if area(points)>0 else -1}
        for index,points in enumerate(contours)
    ]}
Path('src/components/morph-glyphs.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
