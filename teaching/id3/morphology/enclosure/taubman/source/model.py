"""Taubman study. All drafting dimensions in ft; write glTF geometry in SI."""
from pathlib import Path
from collections import defaultdict
import math,struct,json,random
import numpy as np

OUT=Path(__file__).resolve().parent.parent/'assets'; FT=.3048
materials={}
def material(key,color,metal=0,rough=.65,alpha=1):
    srgb=bytes.fromhex(color)
    linear=[v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4 for v in srgb]
    m={'name':key,'pbrMetallicRoughness':{'baseColorFactor':[*linear,alpha],'metallicFactor':metal,'roughnessFactor':rough},'doubleSided':True}
    if alpha<1: m['alphaMode']='BLEND'
    materials[key]=m
material('Mist foil','f4f2e8',.08,.49,.80)
material('Screen perimeter','aab3b1',.55,.44)
material('Opaque zone','9b978a',.29,.52)
material('Recessed base','687575',.19,.61)
material('Primary steel','515d60',.53,.41)
material('Secondary steel','83918f',.55,.43)
material('Dark reveal','3c494b',.15,.63)
material('Brushed metal face','a9a89d',.52,.44)
material('Formed metal return','8d918a',.57,.42)
material('Interior liner','c7ccca',.42,.51)
material('Insulation section','cdab65',.0,.94)
material('Core stipple','b38b4b',.0,.98)
material('Glass','93b3b9',.15,.26,.55)
material('Slab cut','c2c0b4',.0,.9)
material('Cut edge','96988e',.03,.82)
material('Study highlight','b3593b',.24,.48)
material('Fasteners','9aa4a3',.68,.31)
material('Mounting clip','916e59',.46,.43)
material('Setting line','b3c1ba',.10,.63)
material('Finish return','d8d9cd',.43,.49)
material('Datum','a98b66',.20,.67)

class Geometry:
    def __init__(self): self.faces=defaultdict(list)
    def tri(self,m,a,b,c): self.faces[m].append((a,b,c))
    def quad(self,m,a,b,c,d): self.tri(m,a,b,c);self.tri(m,a,c,d)
    def box(self,m,x0,x1,y0,y1,z0,z1):
        if not(x1>x0 and y1>y0 and z1>z0): raise ValueError((m,x0,x1,y0,y1,z0,z1))
        a=(x0,y0,z0);b=(x1,y0,z0);c=(x1,y1,z0);d=(x0,y1,z0);e=(x0,y0,z1);f=(x1,y0,z1);g=(x1,y1,z1);h=(x0,y1,z1)
        for q in [(a,d,c,b),(e,f,g,h),(a,e,h,d),(b,c,g,f),(d,h,g,c),(a,b,f,e)]: self.quad(m,*q)
    def extrude(self,m,ring,length,origin=(0,0,0),axis='x'):
        o=np.array(origin); perms={'x':lambda t,u,v:(t,u,v),'y':lambda t,u,v:(v,t,u),'z':lambda t,u,v:(u,v,t)}
        P=lambda t,u,v:tuple(np.array(perms[axis](t,u,v))+o)
        area=sum(ring[i][0]*ring[(i+1)%len(ring)][1]-ring[(i+1)%len(ring)][0]*ring[i][1] for i in range(len(ring)))
        r=ring[:] if area>0 else ring[::-1]
        a=[P(0,*p) for p in r];b=[P(length,*p) for p in r]
        for i,p in enumerate(r):
            j=(i+1)%len(r);self.quad(m,a[i],a[j],b[j],b[i])
        # End caps by ear clipping; profile may be concave.
        indices=list(range(len(r))); cross=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        while len(indices)>2:
            for i in range(len(indices)):
                p,q,s=indices[i-1],indices[i],indices[(i+1)%len(indices)]
                if cross(r[p],r[q],r[s])<=1e-10:continue
                if any(t not in (p,q,s) and min(cross(r[p],r[q],r[t]),cross(r[q],r[s],r[t]),cross(r[s],r[p],r[t]))>=-1e-10 for t in indices):continue
                self.tri(m,a[s],a[q],a[p]);self.tri(m,b[p],b[q],b[s]);indices.pop(i);break
            else:break
    def bolt(self,x,y,z,r=.085):
        self.extrude('Fasteners',[(math.cos(t*math.pi/6)*r*1.42,math.sin(t*math.pi/6)*r*1.42) for t in range(12)],.012,(x,y,z),'z')
        self.extrude('Fasteners',[(math.cos(t*math.pi/3)*r,math.sin(t*math.pi/3)*r) for t in range(6)],.037,(x,y,z+.011),'z')
    def beam(self,axis,origin,length,d,w,web,fl,m='Primary steel'):
        # I profile in (height, width) coordinates on beams, square column rotated as appropriate.
        hw=w/2;hd=d/2;tw=web/2
        ring=[(-hd,-hw),(-hd+fl,-hw),(-hd+fl,-tw),(hd-fl,-tw),(hd-fl,-hw),(hd,-hw),(hd,hw),(hd-fl,hw),(hd-fl,tw),(-hd+fl,tw),(-hd+fl,hw),(-hd,hw)]
        if axis=='z':ring=[(v,u) for u,v in ring]
        self.extrude(m,ring,length,origin,axis)

class Scene:
    def __init__(self,name):self.name=name;self.parts=[]
    def part(self,key,title,description='',**attrs):
        g=Geometry(); self.parts.append((key,g,dict(role=key,title=title,description=description,**attrs))); return g
    def save(self,filename):
        mats=list(materials); views=[]; acc=[];meshes=[];nodes=[];buf=bytearray(); allpos=[]
        def accessor(data,isidx=False,coords=False):
            while len(buf)%4: buf.append(0)
            off=len(buf);b=data.tobytes();buf.extend(b)
            v={'buffer':0,'byteOffset':off,'byteLength':len(b),'target':34963 if isidx else 34962};views.append(v)
            a={'bufferView':len(views)-1,'componentType':5125 if isidx else 5126,'count':len(data),'type':'SCALAR' if isidx else 'VEC3'}
            if coords:a.update(min=data.min(axis=0).tolist(),max=data.max(axis=0).tolist())
            acc.append(a);return len(acc)-1
        for key,g,attrs in self.parts:
            prim=[]; extras=attrs
            for m,tri in g.faces.items():
                fp=np.asarray(tri,dtype='f4')*FT;n=np.cross(fp[:,1]-fp[:,0],fp[:,2]-fp[:,0]);lens=np.linalg.norm(n,axis=1)
                good=lens>1.e-12
                if not np.any(good):continue
                fp=fp[good];n=n[good]/lens[good,None];norm=np.repeat(n,3,axis=0);pos=fp.reshape(-1,3);allpos.extend([pos.min(axis=0),pos.max(axis=0)])
                pn=np.concatenate((pos,norm),axis=1).astype('f4');u,idx=np.unique(pn,return_inverse=True,axis=0)
                vi=accessor(u[:,:3].astype('<f4'),coords=True);ni=accessor(u[:,3:].astype('<f4'));ii=accessor(idx.reshape(-1).astype('<u4'),True)
                prim.append({'attributes':{'POSITION':vi,'NORMAL':ni},'indices':ii,'material':mats.index(m)})
            if not prim:continue
            meshes.append({'name':attrs['title'],'primitives':prim});nodes.append({'name':attrs['title'],'mesh':len(meshes)-1,'extras':extras})
        while len(buf)%4:buf.append(0)
        asset={'asset':{'version':'2.0','generator':'ID3 Taubman sectional study • drawing units converted from imperial to metres'},'scene':0,'scenes':[{'name':self.name,'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':list(materials.values()),'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]}
        j=json.dumps(asset,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
        with open(OUT/filename,'wb') as f:f.write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(buf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
        v=np.array(allpos);return [v.min(axis=0).tolist(),v.max(axis=0).tolist()]

def frame(s,start,width,ylo,yhi,back,deep=6):
    main=s.part('primary','Columns and edge girders','Primary steel frame at 27 ft on center. Profile sizes are diagrammatic.')
    for x in np.arange(start,start+width+.01,27):
        main.beam('y',(x,ylo,back),yhi-ylo,1,.85,.08,.09)
    for y in [ylo+.7,yhi-.7]:main.beam('x',(start,y,back),width,1.4,.75,.065,.09)
    bm=s.part('secondary','Secondary beams','Secondary steel beams frame back from the perimeter at 9 ft on center.')
    for x in np.arange(start,start+width+.01,9):
        for y in [ylo+.7,yhi-.7]:
            bm.beam('z',(x,y,back-deep),deep-.36,1.15,.49,.057,.072,'Secondary steel')

def railgeom(g,x,y0,y1,z=.0,small=False):
    # open section rail, front flange continuous in contact plane
    w=.29 if not small else .235
    g.box('Secondary steel',x-w,x+w,y0,y1,z-.052,z)
    g.box('Secondary steel',x-.031,x+.031,y0,y1,z-.48,z-.046)
    g.box('Secondary steel',x-w*.72,x+w*.72,y0,y1,z-.50,z-.448)

def core(g,x,y,z,w=9,h=3,depth=.25):
    # Project steel IMP shown with a representative profiled insulating core.
    cham=.032
    g.extrude('Insulation section',[(cham,0),(h-.05,0),(h-.05,depth*.37),(h,depth*.45),(h,depth*.63),(h-.05,depth*.71),(h-.05,depth),(cham,depth),(cham,depth*.70),(.08,depth*.64),(.08,depth*.43),(cham,depth*.37)],w,(x,y,z))
def skin(g,x,y,z,w=9,h=3,outside=True):
    t=.009;wall='Brushed metal face' if outside else 'Interior liner'; sg=-1 if outside else 1
    # Bent returns at long edges; material and profile indicative.
    g.box(wall,x,x+w,y+.018,y+h-.018,z-t/2,z+t/2)
    for yy in [y+.016,y+h-.028]:
        a,b=sorted([z,z+sg*.090]);g.box('Formed metal return' if outside else wall,x,x+w,yy,yy+.012,a,b)
    for xx in [x,x+w-.011]:
        a,b=sorted([z,z+sg*.053]);g.box('Formed metal return' if outside else wall,xx,xx+.011,y+.045,y+h-.045,a,b)
def panel(g,x,y,z,w=9,h=3,mat='Brushed metal face'):
    g.box('Dark reveal',x+.012,x+w-.012,y+.019,y+h-.019,z+.012,z+.214)
    g.box(mat,x+.022,x+w-.022,y+.026,y+h-.026,z+.205,z+.242)
    g.box('Interior liner',x+.020,x+w-.020,y+.037,y+h-.037,z,z+.017)
def slab(g,x0,x1,y,z0,z1,h=.35):
    g.box('Slab cut',x0,x1,y,y+h,z0,z1)
    g.box('Cut edge',x0,x1,y-.12,y,z0,z1)
def make_zones(real=False):
    s=Scene('Taubman Complex • stepped cross-section')
    # Three different return planes follow the recesses of the course photo.
    pl=s.part('base','Recessed lower zone','The lowest volume turns back behind the opaque belt. Its study finish and depth are interpretive.')
    pl.box('Recessed base',22.5,63,0,8.98,-7,-2.0)
    if real:
        for y in np.arange(.18,8.98,.24):pl.box('Cut edge',22.5,63,y,y+.031,-2.0,-1.972)
    sl=s.part('floor','Floor depth and support lines','Cut floor and roof edges give depth to the horizontal elevation datums.')
    slab(sl,9,63,9.0,-7.1,-.37,.33)
    slab(sl,.08,63,38.63,-7.1,-.25,.36)
    frame(s,9,54,9.01,38.80,-.82)
    lower=s.part('zone','Middle opaque belt','The horizontal insulated-metal-panel field steps past the recessed base.')
    if not real:
        lower.box('Opaque zone',9,63,9.01,20.98,-.19,.26)
    else:
        inner=s.part('inner','Installed metal liners','The metal liner is bonded to the insulating core of the horizontal factory unit.')
        infill=s.part('core','Installed insulating cores','Representative rigid insulation. Thickness and composition are unconfirmed for this project.')
        girt=s.part('girt','Wall girts','Vertical supports repeat every 4 ft 6 in across the exposed opaque zone.')
        clips=s.part('fixing','Concealed connections','Representative concealed clips at horizontal panel edges; the actual project fastener is undocumented.')
        for x in np.arange(9,63.01,4.5):
            railgeom(girt,x,9.0,38.65)
            for y in [9.2,38.35]:girt.box('Secondary steel',x-.15,x+.15,y-.09,y+.09,-.69,-.45)
            for y in [12,15,18,21]:
                clips.box('Mounting clip',x-.15,x+.15,y-.12,y+.03,.004,.051)
                clips.box('Mounting clip',x-.15,x+.15,y-.005,y+.03,.045,.20)
                clips.bolt(x,y-.065,.055,.044)
        for ri in range(4):
            for j in range(6):
                x,y=9+j*9,9+ri*3
                skin(lower,x+.019,y,.24,w=8.962)
                core(infill,x+.03,y,.015,w=8.94,depth=.212)
                skin(inner,x+.02,y,.01,w=8.96,outside=False)
    lower.box('Opaque zone',9,9.25,9.01,20.98,-7.05,.25)
    shadow=s.part('reveal','Horizontal shadow joint','The edge beneath the projecting upper scrim separates it from the exposed opaque field.')
    shadow.box('Dark reveal',9,63,20.85,21.06,-.30,.05)
    back=s.part('backwall','Enclosure behind the scrim','The screen stands outside an opaque wall with a band of clerestory glazing.')
    back.box('Opaque zone',.08,63,21.0,27.00,-.20,.22)
    back.box('Opaque zone',.08,63,36.0,38.947,-.20,.22)
    gl=s.part('clerestory','Upper clerestory','The course analysis marks a 9 ft × 9 ft clerestory unit behind the screen.')
    gl.box('Glass',.1,63,27.00,36.0,-.18,-.09)
    for x in np.arange(0,63.01,4.5):gl.box('Primary steel',x-.064,x+.064,26.99,36.02,-.33,-.04)
    for y in [26.99,35.94]:gl.box('Primary steel',0,63,y,y+.11,-.34,-.03)
    sup=s.part('outrigger','ETFE outriggers and perimeter','Steel outriggers carry a separate lightweight screen approximately 18 in outside the weather enclosure.')
    for x in np.arange(0,63.01,9):
        for y in [21.08,38.66]:sup.box('Secondary steel',x-.055,x+.055,y-.073,y+.073,-.27,1.71)
    screen=s.part('screen','Projecting upper ETFE zone','White translucent ETFE scrim on a separate frame; 4 ft 6 in modules in the course reading.')
    for y in [21.02,38.89]:
        sup.box('Screen perimeter',-.03,63.07,y,y+.11,1.59,1.80)
    for x in np.arange(0,63.01,4.5):
        sup.box('Screen perimeter',x-.048,x+.048,21.03,39.00,1.63,1.78)
    if real:
        for j in range(14):screen.box('Mist foil',j*4.5+.047,(j+1)*4.5-.047,21.10,38.90,1.705,1.72)
    else: screen.box('Mist foil',.022,62.978,21.09,38.89,1.706,1.723)
    screen.box('Mist foil',-.018,.0,21.09,38.90,-7.02,1.7)
    sup.box('Screen perimeter',-.04,.073,38.88,39.02,-7.03,1.75)
    sup.box('Screen perimeter',-.04,.073,21.02,21.14,-7.03,1.75)
    # Narrow strip exposes the thickness without inventing an entire adjacent building.
    top=s.part('roof','Section through the roof','A shallow cropped roof plane locates the upper façade edge.')
    top.box('Finish return',.1,63,38.92,38.99,-7.08,-.21)
    return s

def make_unit():
    s=Scene('Opaque field • three by nine foot manufactured units')
    frame(s,0,27,0,12,-.84,3.1)
    rail=s.part('girt','Vertical wall girts','The course model shows a support at each 4 ft 6 in line, including the middle of a 9 ft unit.')
    for x in np.arange(0,27.1,4.5):railgeom(rail,x,0,12)
    for row in range(4):
        for col in range(3):
            isfocus=(row,col)==(2,1)
            g=s.part('focus' if isfocus else 'unit','Selected 9 ft × 3 ft panel' if isfocus else f'Panel {chr(65+col)}{row+1}', 'The selected factory unit has been pulled toward the street to reveal its full perimeter.' if isfocus else 'Horizontal opaque panel. Regular rows share a 3 ft module.')
            z=1.75 if isfocus else 0
            panel(g,9*col,3*row,z)
            if isfocus:
                for x in [9.03,17.90]:g.box('Study highlight',x,x+.065,6.05,8.95,z+.236,z+.262)
                for y in [6.03,8.90]:g.box('Study highlight',9.03,17.97,y,y+.065,z+.236,z+.262)
    return s

def make_layers():
    s=Scene('Three bonded layers • diagrammatically separated')
    inn=s.part('inner','Interior metal liner','Factory-bonded interior facing. Folded edge and sheet gauges are schematic.')
    skin(inn,-1.15,.12,-2.0,outside=False)
    c=s.part('core','Rigid insulating core','Continuous insulating core bonded between the steel faces. Core formulation and project thickness are unconfirmed.')
    core(c,0,0,-.04,depth=.30)
    # Stipple the two exposed cut ends and top surface without suggesting another layer.
    rng=random.Random(484)
    for side in [0,9]:
        xf=side+.001*(1 if side else -1)
        for _ in range(100):
            y=rng.uniform(.10,2.87);z=rng.uniform(-.005,.22);r=rng.uniform(.009,.023)
            c.tri('Core stipple',(xf,y-r,z-r*.5),(xf,y+r*.2,z+r*.7),(xf,y+r,z-r*.7))
    for _ in range(265):
        x=rng.uniform(.03,8.97);y=rng.uniform(.10,2.90); r=rng.uniform(.008,.022)
        c.tri('Core stipple',(x-r,y-r*.2,.261),(x+r*.65,y-r,.261),(x+r*.3,y+r,.261))
    ex=s.part('outer','Exterior metal face','Finished sheet forming the weather-facing surface. Its turned edges are representative.')
    skin(ex,1.15,-.12,2.24)
    return s

def make_attach():
    s=Scene('Where the insulated panel meets the frame')
    # Cropped edge with intermediate girt still visible; x 0..9 is one panel, primary column at left only.
    main=s.part('primary','Primary column and girder','The section ends at a primary frame line; the full primary bay is 27 ft.')
    main.beam('y',(0,-.12,-1.02),7.55,.93,.76,.068,.081)
    main.beam('x',(0,.13,-1.02),12.9,1.06,.71,.062,.087)
    bm=s.part('secondary','Secondary framing','A secondary beam extends inward from the perimeter at the 9 ft line.')
    bm.beam('z',(9,.13,-4.12),2.77,.92,.51,.052,.072,'Secondary steel')
    rg=s.part('girt','Three girt lines','The 9 ft unit crosses three support lines at 0, 4 ft 6 in and 9 ft. Member profiles are diagrammatic.')
    for x in [0,4.5,9]:
        railgeom(rg,x,-.15,6.98)
        # girt brackets connect its rear flange to the perimeter girder at its base.
        rg.box('Secondary steel',x-.23,x+.22,-.12,.33,-.71,-.45)
    adj=s.part('adjacent','Adjacent panel','A short adjacent run records the closed vertical panel joint and continues past the study cut.')
    panel(adj,9,1.5,0,w=3.9)
    lower=s.part('adjacent','Panel below','The neighboring lower course is retained to locate the horizontal joint.')
    panel(lower,.03,-.03,0,w=12.87,h=1.52)
    leaf=s.part('installed','Selected panel, pulled forward','The unit is offset from its receiving support to make the fixing line visible. Rotate to the back to follow the supports.')
    panel(leaf,0,1.5,1.70,9,3,'Brushed metal face')
    for x in [.02,8.94]:leaf.box('Study highlight',x,x+.043,1.55,4.45,1.93,1.96)
    # Fixing plate drawn simply; mark generic interpretation in node and interface.
    fix=s.part('fixing','Illustrative panel fixing','Schematic clip and fastener indicate load transfer. Exact Taubman fastener, gauge, seals and clip geometry are unverified.')
    for x in [0,4.5,9]:
        fix.box('Mounting clip',x-.21,x+.21,4.32,4.59,.007,.045)
        fix.box('Mounting clip',x-.21,x+.21,4.545,4.59,.03,.185)
        fix.box('Mounting clip',x-.21,x+.21,4.55,4.65,.162,.193)
        fix.bolt(x,4.43,.048,.067)
    guide=s.part('alignment','Pull-off alignment','Fine dashed lines mark a diagrammatic pull-off distance; they are not physical spacers.')
    for x in [.12,4.5,8.89]:
        for i in range(5):
            z=.22+i*.30;guide.box('Datum',x-.010,x+.010,4.43,4.45,z,z+.16)
    return s

def m(v):return [round(float(q)*FT,5) for q in v]
def run():
    specs=[('01-zones.glb',make_zones,[-11,52,89],[31.4,19.35,-1],34),('02-unit.glb',make_unit,[30.8,16.6,37.6],[13.5,6.1,-.1],32),('03-layers.glb',make_layers,[-7.1,6.1,11.7],[4.5,1.5,.13],31.5),('04-attachment.glb',make_attach,[20.3,9.7,18.8],[5.85,2.75,-.88],32)]
    cams=[]
    for f,factory,eye,tgt,fov in specs:
        scene=factory();bounds=scene.save(f);cams.append({'file':f,'target':m(tgt),'camera':m(eye),'fov':fov,'bounds':bounds})
    make_zones(True).save('taubman-section.glb')
    (OUT/'camera.json').write_text(json.dumps({'units':'metres','up':'+Y','exterior':'+Z','stages':cams},indent=2))
if __name__=='__main__':run()
