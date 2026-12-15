const detail='https://drive.google.com/open?id=1pGtyzqI4ML9_Ud0l_fY3yswgX1_c3Qxi';
const scale=5/67,L=267*scale+1.2,H=34*scale;
const originX=-.355;
const localX=[.094,.195,.292,.365,.502,.581].map(u=>u*L-.6-originX);

const width=(localX[5]+.57+.693*L-.6-originX)/2;
const rib=[[-0.03,0.0],[0.0,0.0],[0.0167,0.05],[0.02569,0.05],[0.03982,0.0],[0.09376,0.0],[0.10917,0.05],[0.13872,0.05],[0.15798,0.0],[0.19266,0.0],[0.23376,0.05],[0.24147,0.05],[0.25945,0.0],[0.3211,0.0],[0.33651,0.05],[0.34679,0.05],[0.36862,0.0],[0.40587,0.0],[0.42514,0.05],[0.45853,0.05],[0.4778,0.0],[0.52275,0.0],[0.53945,0.05],[0.54844,0.05],[0.56899,0.0],[0.6011,0.0],[0.64477,0.05],[0.65248,0.05],[0.67174,0.0],[0.7,0.0]];
export {rib};
export default {
 singleSource:true,
 label:'Street elevation · occupied-office retrofit cassette',
 origin:[originX,3*H,-.70],along:[1,0],outward:[0,-1],extent:[0,width,0,H],skin:[-.98,.34],focus:[localX[1]-.32,H*.48],detail:[1.70,1.14],source:detail,
 note:'Six street windows register to the third occupied course. Two adjacent transport cassettes illustrate Machiels’ documented average of three windows per lift. Their shipping seam is placed provisionally halfway between openings; the elevation does not mark its exact position. The sampled openings follow the elevation and the jamb construction follows sheet 06. Fastener gauges and bracket profiles are undimensioned.',
 captions:{
  "3": "Two 730 mm wide Aluzinc sheets overlap by 30 mm, leaving 700 mm of useful cover. The sheets belong to a larger timber cassette that travels with its windows.",
  "4": "The folded metal bears on crossed 38 × 63 mm timber battens. A 14 mm fibre-cement board covers 200 mm of mineral wool between timber studs, with polyethylene on the room side.",
  "5": "Trace the sill through each steel seat and diagonal tie to the existing concrete posts. The upper clips show a possible lateral restraint. Steel profiles and anchor positions are schematic."
},
};
