// The two nearly frontal COOKFOX photographs share the jambs of the boardwalk entrance.
// Stations increase from the archive corner (left in the photographs) towards the theater.
const maker='https://dmd-world.com/projects/bruce-springsteen-archives';
const length=206*.3048,height=30*.3048;
const station=px=>(px-132)*length/771;
const ranges=[[132,466,'Archive frontage'],[466,629,'Boardwalk entrance'],[629,903,'Theater frontage']];
export default {
 singleSource:true,completeElevation:true,label:'Boardwalk entrance elevation',origin:[length,0,0],along:[-1,0],outward:[0,-1],
 extent:[0,length,0,height],skin:[-.53,.22],focus:[station(513),4.1],detail:[1.6,1.8],source:maker,
 regions:ranges.map(([a,b,label])=>({label,from:station(a)-1e-8,to:station(b)})),
 captions:{3:'Compare the two installed panel edges and the course rail behind them.',4:'The angled face and its returned edges are one formed steel sheet. The backing stays behind the ventilated cavity.',5:'The erection photograph locates the course rail ahead of the fibrous insulation. The concealed rail-to-building connection is unpublished.'},
 note:'The finished boardwalk elevation is traced from COOKFOX photographs published by DMD. Panel widths and course elevations are scaled. Concealed fasteners, sheet gauge, and individual glass plies are indicative.'
};
