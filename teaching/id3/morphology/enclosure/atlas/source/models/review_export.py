"""Build the evidence-checked atlas and matching Rhino 7 downloads."""
import gzip,hashlib,json,re
import numpy as np
import rhino3dm as rh
from records import ROOT,SITE,CASES
from export import glb
from review_geometry import spiez,tortosa,material_sample,located_structure
from registered_studies import STRUCTURES, ateliers_elevation, spiez_floor, calgary_developed
from surveyed_context import models_for
import surveyed_details as details
from concurrent.futures import ProcessPoolExecutor

def sources_for(c):
    s=SITE/c['slug']/'study.js';return json.loads(s.read_text().split('=',1)[1].strip().rstrip(';'))
def studied(c,k):
    i=c['id']
    if k==5:return models_for(i)
    if k==0 and i in (0,1,3,5,6,9,11,12,15,21):return details.facade_elevation(i)
    if i==8 and k in (1,2):return details.arizona_louver()
    if i==9 and k in (2,3):return details.erie(k)
    if i==11 and k in (2,3):return details.yale(k)
    if i==12 and k in (2,3):return details.osu(k)
    if i==15 and k==3:return details.barnes_detail()
    if i==20 and k in (2,3):return details.shutter(k)
    if i==22 and k in (2,3):return []
    if i==17 and k==0:return ateliers_elevation()
    if i==3 and k==3:return spiez_floor()
    if i==5 and k==3:return STRUCTURES[i]()
    if i==18:
        if k==0:return calgary_developed()
        if k==1:return details.calgary_motif()
        return []
    if i==5 and k in (1,2,4):return tortosa({1:['ribbed','open','corner'],2:['ribbed'],4:['corner']}[k])
    if i==3 and k==2:return spiez(False)
    if i==0 and k in (1,3):return material_sample(c)
    if i in (1,4,15) and k==2:return material_sample(c)
    if i==6 and k==3:return material_sample(c)
    if i==7 and k==1:return located_structure(c)
    if i==7 and k in (2,3):
        from drawing_cuts import zurich
        return zurich(False)
    return []

def cad(case,scenes,meta,outfile):
    doc=rh.File3dm()
    metric=case['id'] in (6,7,8,11,13,20,23)
    doc.Settings.ModelUnitSystem=rh.UnitSystem.Meters if metric else getattr(rh.UnitSystem,'None')
    doc.Strings.SetString('Units and scale','Metric model, cut extents for presentation.' if metric else 'Mixed or uncalibrated drawing scales. Only dimensions explicitly identified on a part or in its reference may be measured as metres.')
    doc.Strings.SetString('Assembly','Teaching stages are positioned side by side. Detached sections and exploded plan comparisons are identified in each stage description.')
    doc.Strings.SetString('Study',case['title']);doc.Strings.SetString('Reading guide',meta['note'])
    offset=0
    for k,els in enumerate(scenes):
        if not els:continue
        rec=meta['manifest']['stages'][k]; title=meta['stages'][k]['label'] if k<4 else ('Corner' if k==4 else 'Structural context')
        p=rh.Layer();p.Name=f'{k+1:02d} {title}';idx=len(doc.Layers);doc.Layers.Add(p)
        polygons={};scale_note=rec.get('basis','');ref=meta['evidence'][rec['reference']];url=ref.get('publication') or meta['wallReference']
        lo=np.asarray(rec['bounds'][0]);hi=np.asarray(rec['bounds'][1]);tx=offset-lo[0];offset+=max(.8,hi[0]-lo[0])+3
        for el in els:
            cs,sn=np.cos(el.yaw),np.sin(el.yaw)
            for (_,col),(vs,fs) in el.template.buckets.items():
                key=(el.title,col);mesh=polygons.setdefault(key,rh.Mesh());n=len(mesh.Vertices)
                for x,y,z in vs:
                    X=cs*x+sn*z+el.pos[0]+tx;Y=y+el.pos[1];Z=-sn*x+cs*z+el.pos[2]
                    mesh.Vertices.Add(X,-Z,Y)
                for a,b,d in fs:mesh.Faces.AddFace(n+a,n+b,n+d)
        for (title,col),mesh in polygons.items():
            match=re.search(r' \[([^\]]+)\]$',title)
            source=meta['evidence'].get(match.group(1),ref) if match else ref
            url_for_part=source.get('publication') or url
            att=rh.ObjectAttributes();att.Name=title[:match.start()] if match else title;att.LayerIndex=idx
            att.ObjectColor=tuple(int(col[i:i+2],16) for i in [0,2,4])+(255,);att.ColorSource=rh.ObjectColorSource.ColorFromObject
            att.SetUserString('Project reference',url_for_part);att.SetUserString('Geometry basis',scale_note);att.SetUserString('Source drawing or photograph',source['title'])
            mesh.Normals.ComputeNormals();mesh.Compact();doc.Objects.AddMesh(mesh,att)
        doc.Strings.SetString(f'Stage {k+1}',scale_note+' — '+url)
    assert doc.Write(str(outfile),7)

def build(c):
    dest=SITE/c['slug']/'assets';meta=sources_for(c)
    scenes=[studied(c,k) for k in range(6)]
    for k,els in enumerate(scenes):
        rec=meta['manifest']['stages'][k]
        if not els:
            assert rec['mode']=='source',(c['slug'],k,'Empty geometry')
            continue
        assert rec['mode']=='model',(c['slug'],k,'Unused model')
        c['text'][min(k,3)][0]=(meta['stages']+meta['views'])[k]['explanation']
        raw,cam=glb(els,c,k)
        file=f'stage-{k+1}.glb.gz';blob=gzip.compress(raw,compresslevel=8,mtime=0);(dest/file).write_bytes(blob)
        cam['file']=file+'?v='+hashlib.sha256(blob).hexdigest()[:12];rec.update(cam)
        distance=max(.1,float(np.linalg.norm(np.asarray(cam['camera'])-np.asarray(cam['target']))))
        if rec.get('projection')=='plan':
            target=np.array(cam['target']);rec['camera']=(target+distance*np.array([0.,1.,.018])).tolist()
        if rec.get('projection')=='section':
            target=np.array(cam['target']);rec['camera']=(target+distance*np.array([0.,0.,1.])).tolist()
    cad(c,scenes,meta,dest/'study.3dm')
    (dest.parent/'study.js').write_text('window.ENCLOSURE_STUDY='+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+';\n')
    print(c['slug'],[len(a) for a in scenes],flush=True)
if __name__=='__main__':
    taub=dict(id=0,slug='taubman',title='Taubman Complex',text=[['',''] for _ in range(4)],parts=['Panel face','Panel','Liner','Fixing','Frame'])
    with ProcessPoolExecutor(max_workers=4) as pool:list(pool.map(build,[taub]+CASES))
