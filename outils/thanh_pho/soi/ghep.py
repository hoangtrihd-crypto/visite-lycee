import sys;from PIL import Image,ImageDraw
o,n,*f=sys.argv[1:];n=int(n);im=[Image.open(x).resize((800,533)) for x in f];W=Image.new('RGB',(800*n,533*((len(im)+n-1)//n)))
for i,(q,x) in enumerate(zip(im,f)): ImageDraw.Draw(q).text((8,8),x.split('/')[-1],fill='yellow',font_size=22);W.paste(q,(i%n*800,i//n*533))
W.save(o,quality=85)
