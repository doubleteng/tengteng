import {registered,spec,block,roundFix} from './four-drawing-tools.js';
import {pierced} from '../cases/euravenir.js';
const dossier='https://s3-eu-west-1.amazonaws.com/lan-test/projects/project_files/lille/LAN_LILLE_EN-web.pdf';
const section='https://drive.google.com/open?id=1gk_Or-01P7t9a0CmZW4hp6zEMBKOFogB';
const elevation='https://drive.google.com/open?id=1tUyPW6KiaDIB6eks5xZt_2M_VWk4q4OU';
const hardware='https://www.caue-observatoire.fr/ouvrage/tour-euravenir-euralille/?export=fiche-pdf';
const pt=([x,z])=>[(x-435)*.093,(z-365)*.093],a=pt([504,522]),b=pt([351,522]);
const W=a[0]-b[0],H=9.85,grid=1.35;
const u=[0];for(let x=grid;x<W;x+=grid)u.push(x);u.push(W);
const levels=[0,3.25,7.05,H];
const copper='#986548',rail='#687b82',glass='#80a5b4';
const panel=spec('estimated','1.0 mm indicative oxidized copper; 1.35 m architectural grid documented by LAN. Punched openings are enlarged to show light passing through; the tooling pattern is unresolved.',dossier+'#page=7');
const U=spec('drawing','U-shaped vertical grid member, 1.35 m centre to centre. Shown 90 mm wide × 60 mm deep × 3 mm thick, indicative section.',hardware);
const backing=spec('estimated','Clear inner glazing shown as two 6 mm panes and a 12 mm cavity. LAN identifies the screened double skin; the installed glass build-up is unpublished.',dossier+'#page=7');
export default {
 label:'Crown · perforated copper over office glazing',...registered(a,b,24.75),
 extent:[0,W,0,H],skin:[-.58,.18],focus:[5.4,4.02],detail:[2.6,2.4],source:elevation,
 note:'The front crown in Julien Lanoo’s elevation photograph has closed copper bands above and below a screened field. The model fits LAN’s 1.35 m grid to the traced upper plate. The copper pores are enlarged for legibility. Glass thickness, receiver brackets, punched pattern, section gauges and secondary cut lengths are indicative.',
 captions:{
  3:"Adjacent copper sheets turn back at the vertical U-section on the 1.35 m façade grid. Their separate returns preserve a joint between units; the return depth and fixing positions are indicative.",
  4:"Folded, perforated copper stands out from the inner glazing between closed copper bands. The enlarged pores let students see light through both skins; sheet gauge and glass build-up are indicative.",
  5:"The screen fixes to metal U-sections at the bay edges. The model traces these carriers back to the perimeter beam through illustrative stand-offs; LAN’s section locates the beam without specifying the bracket."
 },
 build(z){
  for(let i=0;i<levels.length-1;i++){
   const y=levels[i],id='floor-'+i;
   block(z,'primary',id,'Primary perimeter beam',spec('drawing','Position follows the lengthwise section; 210 × 350 mm section is proportional.',section),0,W,y-.405,y-.055,-.465,-.255,'#b9b9b0');
   block(z,'primary',id,'Floor slab behind crown',spec('drawing','The plate stops at the primary beam; 190 mm model depth.',section),0,W,y-.19,y,-.85,-.30,'#c4c4b9');
  }
  u.forEach((x,i)=>{
   const id='carrier-'+i,ua=Math.min(W-.045,Math.max(.045,x));
   z.part('support',id,'U-section on vertical façade grid',U,g=>{
    const p=[[ua-.045,-.055],[ua+.045,-.055],[ua+.045,.005],[ua+.042,.005],[ua+.042,-.052],[ua-.042,-.052],[ua-.042,.005],[ua-.045,.005]];
    g.plate('Continuous U carrier',p.map(([w,d])=>[w,-.175,d]),[0,H+.175,0],rail);
   });
   levels.slice(0,-1).forEach(floor=>{
    const y=floor-.125;
    z.part('support',id,'Crown receiver at floor edge',spec('estimated','200 mm stand-off from primary beam to U-section. End plates and reach illustrate the connection; the project detail is unavailable.',section),g=>{
     g.box('Plate at edge beam',[ua,y,-.254],[.087,.13,.007],rail);
     g.box('Stand-off blade to U-section',[ua,y,-.155],[.010,.074,.205],rail);
     g.box('Connector to U carrier',[ua,y,-.056],[.077,.088,.008],rail);
    });
   });
  });
  for(let i=0;i<u.length-1;i++){
   for(const t of levels.slice(1,-1)){
    const left=u[i]+.014,right=u[i+1]-.014;
    block(z,'support','glass-'+i,'Glazing anchor at floor edge',spec('estimated','Bearing area of the jamb at the edge beam. The section does not give a fastener schedule.',section),left,left+.036,t-.21,t-.10,-.255,-.218,rail);
    block(z,'support','glass-'+i,'Glazing anchor at floor edge',spec('estimated','Bearing area of the jamb at the edge beam. The section does not give a fastener schedule.',section),right-.036,right,t-.21,t-.10,-.255,-.218,rail);
   }
   const x=u[i]+.010,xx=u[i+1]-.010,w=xx-x;
   const strip=(id,l,r)=>block(z,'panel',id,'Solid oxidized copper crown band',panel,x,xx,l,r,.004,.005,copper);
   strip('lower-band-'+i,0,.80);strip('cap-band-'+i,H-1.10,H);
   block(z,'backing','glass-'+i,'Inner glazed skin · exterior pane',backing,x+.032,xx-.032,.80,H-1.10,-.180,-.174,glass);
   block(z,'backing','glass-'+i,'Inner glazed skin · interior pane',backing,x+.032,xx-.032,.80,H-1.10,-.198,-.192,'#a2b9bf');
   for(const X of [x+.018,xx-.018])block(z,'joint','glass-'+i,'Frame at glazing edge',backing,X-.014,X+.014,.80,H-1.10,-.218,-.170,'#607480');
   for(let j=0;j<3;j++){
    const y=.80+j*(H-1.90)/3+.008,yy=.80+(j+1)*(H-1.90)/3-.008,id='copper-'+(i+1)+'-'+(j+1);
    z.part('panel',id,'Folded, perforated copper sheet',panel,g=>pierced(g,'Through-punched copper',x,.005,w,yy-y,true,y,.001,Math.max(3,Math.round(w/.2)),11));
    for(const [X,end] of [[x,1],[xx,-1]]){
     block(z,'joint',id,'Folded sheet return at shared vertical grid',spec('estimated','Return measured proportionally; the two panel edges terminate separately on the U grid.',hardware),X+(end<0?-.001:0),X+(end>0?.001:0),y,yy,-.023,.007,copper);
     for(const v of [y+.095,yy-.095]){
      z.part('fixing',id,'Fixing to U-section flange',spec('estimated','The U-section is documented. Fixing position and 6 mm illustrative shank are unscheduled.',hardware),g=>{
       g.box('Connection tab bearing on U flange',[X+end*.013,v,-.005],[.049,.031,.022],rail);
       roundFix(g,'Indicative folded-edge fixing',X+end*.018,v,-.025,.014,.003,'#798183');
      });
     }
    }
   }
  }
 }
};
