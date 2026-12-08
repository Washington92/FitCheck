from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
root=Path('android/app/src/main/res')
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def art(size,adaptive=False):
    im=Image.new('RGBA',(size,size),(16,17,20,255))
    d=ImageDraw.Draw(im)
    f=ImageFont.truetype(font,round(size*(.115 if adaptive else .145)))
    label='FitCheck'
    box=d.textbbox((0,0),label,font=f)
    tw=box[2]-box[0]
    rad=size*.018
    x=(size-tw-rad*2-size*.025)/2
    y=(size-(box[3]-box[1]))/2-box[1]
    d.text((x,y),label,font=f,fill='white')
    cx=x+tw+size*.025+rad
    cy=size*.54
    d.ellipse((cx-rad,cy-rad,cx+rad,cy+rad),fill='#ff9f0a')
    return im
for density,size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    folder=root/('mipmap-'+density)
    folder.mkdir(parents=True,exist_ok=True)
    for name in ['ic_launcher','ic_launcher_round']:
        art(size*4).resize((size,size),Image.Resampling.LANCZOS).save(folder/(name+'.png'))
    art(size*9,True).resize((size*9//4,size*9//4),Image.Resampling.LANCZOS).save(folder/'ic_launcher_foreground.png')
for folder in root.glob('mipmap-anydpi*'):
    for p in folder.glob('ic_launcher*.xml'):
        p.unlink()
