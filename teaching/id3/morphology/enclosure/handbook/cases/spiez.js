import {frameSpans,insidePlan} from './surveyed-framing.js';
import {piercedSlab,wall,blend} from './facade-solid-helpers.js';
const ground=[[222,194],[550,111],[552,193],[389,251],[349,335],[400,401],[375,457],[240,442]];
const upper=[[205,202],[529,121],[534,200],[390.12,252.59],[342.99,352.48],[384.90,406.49],[356,463],[224,449]];
const stairs=[[282,345],[313,343],[316,373],[285,376]];
const plan=(loop,up)=>loop.map(([x,z])=>[(x-(up?205:222))*10/75,(z-(up?202:194))*10/75]);
const level=48*10/116,roof=89*10/116;
const concrete='#adb5b0', timber='#bb966c', slate='#657a7e', glazing='#91b7c0';
const section='https://bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Detail_2016.pdf#page=4';
const lignum='https://www.bauzeit.com/upload/projects/356/BIbliothek_Spiez_Copyright_Holzbulletin_Lignum_2015.pdf';
function frame(g){
  // Lignum 2652: real stair footprint. The adjacent technical/heating room 12 is floored.
  const fromPaper=([u,v])=>[(u-39)*.0567,(v-255)*.0567];
  const core=[[219,582],[292,578],[301,664],[225,669]].map(fromPaper);
  const upperRing=plan(upper,true),groundRing=plan(ground,false);
  piercedSlab(g,'Reinforced concrete ground slab · 200 mm',[groundRing],-.20,.20,concrete);
  const hollowDeck=(name,ring,opening,bottom,skin0,rib,skin1)=>{
    const rings=opening?[ring,opening]:[ring];
    piercedSlab(g,name+' · lower three-ply skin '+Math.round(skin0*1000)+' mm',rings,bottom,skin0,timber);
    piercedSlab(g,name+' · upper three-ply skin '+Math.round(skin1*1000)+' mm',rings,bottom+skin0+rib,skin1,'#cbb08e');
    const wings=[[ring[0],ring[1],ring[2],ring[3]],[ring[0],...ring.slice(3)]];
    for(const [i,wing] of wings.entries()){
      const a=ring[0],b=i===0?ring[1]:ring[7],d=Math.hypot(b[0]-a[0],b[1]-a[1]),e=[(b[0]-a[0])/d,(b[1]-a[1])/d],n=[-e[1],e[0]];
      const local=p=>[(p[0]-a[0])*e[0]+(p[1]-a[1])*e[1],(p[0]-a[0])*n[0]+(p[1]-a[1])*n[1]];
      const world=(x,z,y)=>[a[0]+e[0]*x+n[0]*z,y,a[1]+e[1]*x+n[1]*z];
      const shapes=[wing.map(local)];if(opening&&i===1)shapes.push(opening.map(local));
      const extent=shapes[0].map(p=>p[0]);
      for(let x=Math.min(...extent)+.32;x<Math.max(...extent);x+=rib===.32?.50:.68)for(const [lo,hi] of frameSpans(shapes,0,x)){
        g.beam(name+(rib===.32?' · C24 rib at 500 mm centres':' · roof rib, pitch indicative'),world(x,lo,bottom+skin0+rib/2),world(x,hi,bottom+skin0+rib/2),rib===.32?.10:.08,rib,'#ac825c');
      }
    }
    if(opening)for(let e=0;e<opening.length;e++){
      // Close the exposed box ends at the stair well just as at the perimeter.
      const a=opening[e],b=opening[(e+1)%opening.length];
      wall(g,name+' · closing rib along stair opening (indicative)',a,b,bottom+skin0,bottom+skin0+rib,.08,'#a27a54');
    }
    for(let e=0;e<ring.length;e++){
      const a=ring[e],b=ring[(e+1)%ring.length];
      wall(g,name+' · perimeter closing rib',a,b,bottom+skin0,bottom+skin0+rib,.08,'#a27a54',-.08);
    }
  };
  const floorBottom=level-.532,roofBottom=roof-.334;
  hollowDeck('Intermediate floor box',upperRing,core,floorBottom,.040,.320,.027);
  hollowDeck('Roof box',upperRing,null,roofBottom,.027,.280,.027);
  for(const [a,b] of [[0,3],[3,2],[2,1]])wall(g,'Cast concrete stair core',core[a],core[b],0,roofBottom,.23,concrete);
  // The central service strip and its returns bound the internal bearing lines.
  // Other office partition walls shown in the ground and upper plans are non-bearing.
  const surveyedLines=[
    [[201,351],[210,489],[219,581],[225,667]],
    [[276,348],[283,488],[292,579],[300,663],[309,793]],
    [[642,269],[721,246],[811,218]]
  ];
  for(let tier=0;tier<2;tier++){
    const low=tier?level-.145:0,bearing=tier?roofBottom:floorBottom;
    for(const line of surveyedLines){
      const axis=line.map(fromPaper);
      for(const [i,p] of axis.entries()){
        if(i&&!(line!==surveyedLines[2]&&i===3))g.beam('Interior glulam girder · service-spine bearing line',[axis[i-1][0],bearing-.15,axis[i-1][1]],[p[0],bearing-.15,p[1]],.20,.30,'#a57d50');
        if(!(line!==surveyedLines[2]&&(i===2||i===3))&&!insidePlan([core],p[0],p[1],.08))g.box('Visible glulam post · location proportional to plan/frame line',[p[0],(low+bearing-.30)/2,p[1]],[.20,bearing-.30-low,.20],'#ae8557');
      }
    }
    const ring=tier?upperRing:groundRing;
    for(let e=0;e<8;e++){
      const a=ring[e],b=ring[(e+1)%8],point=t=>blend(b,a,t),len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const openings=records[e]?.levels[tier].windows??courtWindows[tier][e-2]??[];
      const blocked=e===1&&!tier?[[.23,.91]]:[];
      const bounds=[...new Set([0,1,...openings.flat(),...blocked.flat()])].sort((j,k)=>j-k);
      for(let k=1;k<bounds.length;k++){
        const l=bounds[k-1],r=bounds[k],t=(l+r)/2;
        if(blocked.some(([x,y])=>t>x&&t<y))continue;
        const isOpen=openings.some(([x,y])=>t>x&&t<y);
        if(!isOpen){
          const count=Math.max(1,Math.ceil(((r-l)*len-.105)/.625));
          for(let j=0;j<=count;j++){
            const ctr=j===count?r:l+.625*j/len,w=(j===0||j===count?.065:.030)/len;
            wall(g,j===0||j===count?'Facade glulam jamb post':'Stud in opaque prefabricated wall · 625 mm typical',point(Math.min(1,ctr+w)),point(Math.max(0,ctr-w)),low,bearing-.23,.28,timber,-.28);
          }
        }
        wall(g,'LVL perimeter bearing / lintel · continuous over glazing',point(r),point(l),bearing-.23,bearing,.28,'#a9845b',-.28);
      }
    }
  }
}
// Opaque/open boundaries digitised from Lignum 2652 at both levels; t runs opposite the plan-ring direction.
const courtWindows=[
  [[[.150,.225],[.420,.485],[.670,.715]],[[.520,.970]],[[.330,.535],[.885,.970]],[[.330,.450]]],
  [[[.030,.110],[.170,.245],[.305,.350],[.430,.500],[.565,.630],[.660,.705],[.810,.980]],[[.060,.255],[.295,.530],[.770,.960]],[[.080,.225],[.355,.500]],[[.035,.080],[.155,.200],[.270,.510],[.640,.665]]]
];
function facade(g,zone){
  for(let tier=0;tier<2;tier++){
    const ring=plan(tier?upper:ground,!!tier),lo=tier?level:0,hi=tier?roof:level;
    for(let edge=0;edge<8;edge++){
      const a=ring[edge],b=ring[(edge+1)%8],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const measured=records[edge]?.levels[tier];
      const point=t=>blend(b,a,t);
      const windows=measured?.windows??courtWindows[tier][edge-2]??[];
      const blocked=edge===1&&!tier?[[.23,.91]]:[];
      const cuts=[...new Set([0,1,...windows.flat(),...blocked.flat()])].sort((a,b)=>a-b);
      for(let k=1;k<cuts.length;k++){
        const s=cuts[k-1],t=cuts[k],u=(s+t)/2;
        if(blocked.some(([l,r])=>u>l&&u<r))continue;
        const glazed=windows.some(([l,r])=>u>l&&u<r);
        wall(g,glazed?'Glazing behind exterior screen':'Opaque insulated timber wall',point(t),point(s),lo+.025,hi-.025,glazed?.035:.20,glazed?(zone?'#398496':glazing):(zone?'#c19364':'#978575'),-.21);
      }
      const centers=measured?.slats??Array.from({length:Math.ceil(len/.29)},(_,i)=>(i+.5)/Math.ceil(len/.29));
      for(const t of centers){
        if(blocked.some(([l,r])=>t>l&&t<r)||(!tier&&edge===3&&windows.some(([l,r])=>t>=l&&t<=r)))continue;
        const w=.05/len;
        wall(g,measured?'100 × 100 mm individually replaceable spruce':'Courtyard screen · photograph-proportioned rhythm',point(Math.min(1,t+w)),point(Math.max(0,t-w)),lo+.025,hi-.025,.10,zone?'#806850':'#725f51');
      }
    }
  }
  piercedSlab(g,'Flat timber roof perimeter',[plan(upper,true)],roof-.04,.04,'#a8a89c');
}
function layered(g,detail){
  let z=0;const gap=detail===4?.052:0;
  const width=detail===3?.64:.72,height=detail===3?.58:.74;
  function sheet(name,thickness,color){g.box(name,[0,0,z+thickness/2],[width,height,thickness],color);z+=thickness+gap;}
  if(detail!==3){
    sheet('19 mm three-ply interior lining',.019,'#e0cb9f');
    sheet('15 mm OSB · taped airtight layer',.015,'#a78559');
    for(const x of [-.32,.32])g.box('280 mm structural timber stud',[x,0,z+.14],[.08,height,.28],timber);
    g.box('Insulation between structural studs',[0,0,z+.14],[width-.16,height*.82,.28],'#d9bd79');z+=.28+gap;
    sheet('Vapour-open fibreboard · 15 mm in Lignum cut',.015,'#b8a680');
    sheet('Wind barrier',.002,'#52676a');
    for(const x of [-.24,.24])g.box('Vertical vent batten · 30 mm',[x,0,z+.015],[.05,height,.03],timber);z+=.03+gap;
  }
  for(const y of [-height*.32,height*.32])g.box('Horizontal counter-batten · 30 mm',[0,y,z+.015],[width,.05,.03],timber);z+=.03+gap;
  for(let i=0;i<5;i++)g.box('Vertical spruce boarding · 20 mm',[(i-2)*width/5,0,z+.01],[width/5-.002,height,.02],'#ac9070');z+=.02+gap;
  for(const x of [-.16,.10]){
    for(const y of [-height*.32,height*.32])g.box('60 × 60 × 20 mm polymer spacer',[x,y,z+.01],[.06,.06,.02],'#505e60');
    g.box('100 × 100 mm spruce screen member',[x,0,z+.07+gap],[.10,height,.10],'#8b715a');
  }
  if(detail===5){
    g.box('Lower floor-box skin · 40 mm',[0,-.24,-.27],[width,.04,.54],timber);
    g.box('Timber box rib · 320 mm',[0,-.06,-.27],[.10,.32,.54],'#9c744d');
    g.box('Upper floor-box skin · 27 mm',[0,.1135,-.27],[width,.027,.54],timber);
  }
}
export default {title:'Library and Toy Library, Spiez',architect:'bauzeit architekten',system:'Timber screen, ventilated boarding and hollow-box floors',
sources:[{label:'Lignum · structural description, plans, sections and wall cut',url:lignum},{label:'bauzeit · project photographs, sections and elevations',url:'https://bauzeit.com/de/projekte/bibliothek-ludothek-verwaltung-13'},{label:'DETAIL · measured facade section',url:section}],
views:[{title:'Timber decks and concrete stair',source:0,note:'Two floor outlines are registered on the scale bars. The stair stabilizes the timber structure. Opaque stretches of the two plans locate the 280 mm exterior bearing wall. LVL headers bridge window openings directly below the box decks. The 320 mm floor ribs and 280 mm roof ribs sit between separately modeled three-ply skins. The stair opening follows the plan; the adjoining technical room remains floored. Internal support and rib spacings are proportional.'},{title:'Timber screen around the courtyard',source:1,note:'Four elevations determine the outer-face slat positions. Courtyard opening widths are sampled independently from the two Lignum plans. The courtyard screen pitch is approximate. The lower east entrance structure lacks its detail drawing.'},{title:'Screen over glass and opaque walls',source:1,note:'Blue marks glazing. Ochre marks the insulated wall. The same 100 mm square members shade windows and form guards in front of openings.'},{title:'Individually spaced screen members',source:0,note:'Each solid timber member bears on separate plastic spacers. The boarded layer continues behind the visible joints; spacers leave a drying gap.'},{title:'Opaque wall layers',source:0,note:'Lignum p. 2655 gives the dimensions. The exploded cut separates the cross-battens, wind barrier, insulation and airtight OSB. The hidden fixing schedule is unpublished.'},{title:'Screen to floor edge',source:0,note:'The battens carry the outer boarding back to the 280 mm timber wall. The three-layer box skins and 320 mm rib show the floor meeting the wall. The source does not size individual fasteners.'}],
build(g,view){if(view===0)frame(g);else if(view<3)facade(g,view===2);else layered(g,view);}
};

export const records={"0":{"source":"north-face","levels":[{"slats":[0.001638,0.004899,0.014713,0.023707,0.033506,0.0425,0.047414,0.051494,0.055589,0.060489,0.064569,0.068664,0.073563,0.078463,0.082557,0.091552,0.100532,0.109526,0.115244,0.11852,0.12342,0.127514,0.132414,0.141408,0.150402,0.154483,0.163477,0.172471,0.181466,0.190445,0.196178,0.19944,0.204353,0.209253,0.213333,0.217428,0.222328,0.226422,0.231322,0.235402,0.240316,0.244397,0.249296,0.253391,0.25829,0.263204,0.267284,0.271365,0.276279,0.280359,0.285273,0.294253,0.299167,0.308161,0.316322,0.326135,0.33023,0.335129,0.33921,0.344124,0.348204,0.353103,0.357198,0.362098,0.366193,0.375187,0.384167,0.393161,0.398879,0.402155,0.407055,0.411149,0.416049,0.420129,0.429124,0.434037,0.443017,0.452011,0.461006,0.465086,0.47,0.47408,0.478994,0.483075,0.487974,0.492888,0.496968,0.501063,0.510862,0.519037,0.528032,0.53375,0.537845,0.541925,0.546825,0.55092,0.555819,0.563994,0.568894,0.577888,0.586882,0.595876,0.600776,0.604871,0.60977,0.613851,0.618764,0.622845,0.627759,0.637557,0.646552,0.655546,0.66454,0.67352,0.682514,0.691509,0.700503,0.710302,0.719296,0.727471,0.74954,0.753635,0.758534,0.76671,0.771609,0.780603,0.789598,0.798592,0.803491,0.807572,0.812486,0.816566,0.820661,0.82556,0.83046,0.834555,0.839454,0.843534,0.848448,0.852529,0.856624,0.861523,0.866422,0.870517,0.879511,0.888491,0.897486,0.903204,0.90648,0.911379,0.915474,0.920374,0.924468,0.933448,0.938362,0.947356,0.956336,0.966968,0.971868,0.975963,0.980862,0.984943,0.989856,0.993937,0.996394],"windows":[[0.03017241379310345,0.05890804597701149],[0.10201149425287356,0.1307471264367816],[0.15373563218390804,0.19827586206896552],[0.3649425287356322,0.41235632183908044],[0.5,0.5373563218390804],[0.6278735632183908,0.7514367816091954],[0.867816091954023,0.9123563218390804]]},{"slats":[0.001638,0.004899,0.008994,0.013894,0.018793,0.028606,0.033506,0.046595,0.051494,0.055589,0.060489,0.064569,0.073563,0.078463,0.085014,0.089095,0.093994,0.098908,0.102989,0.107888,0.111983,0.120977,0.129971,0.134871,0.138951,0.147945,0.152845,0.15694,0.16102,0.165934,0.170833,0.174914,0.179009,0.188822,0.197802,0.201897,0.206796,0.214971,0.222328,0.231322,0.236221,0.249296,0.25421,0.25829,0.263204,0.267284,0.276279,0.280359,0.287716,0.29181,0.29671,0.301609,0.305704,0.310603,0.314698,0.323678,0.332672,0.337586,0.341667,0.350661,0.357198,0.366193,0.371092,0.384167,0.38908,0.393161,0.39806,0.402155,0.411149,0.416049,0.420129,0.425043,0.434037,0.438118,0.452011,0.456925,0.461006,0.465086,0.47,0.478994,0.483075,0.490431,0.494511,0.499425,0.504325,0.50842,0.513319,0.517399,0.526394,0.535388,0.540287,0.544382,0.553376,0.559914,0.563994,0.568894,0.573807,0.577888,0.586882,0.595876,0.604871,0.60977,0.613851,0.618764,0.625302,0.629382,0.634296,0.639195,0.643276,0.64819,0.65227,0.661264,0.670259,0.675158,0.679253,0.688233,0.693147,0.697227,0.702141,0.70704,0.711121,0.715216,0.720115,0.729109,0.738103,0.743003,0.747083,0.756078,0.760172,0.765072,0.769167,0.774066,0.778147,0.78306,0.787141,0.796135,0.805129,0.810029,0.814109,0.823103,0.83046,0.834555,0.839454,0.843534,0.848448,0.852529,0.859066,0.86398,0.86806,0.872974,0.877874,0.881954,0.886049,0.895043,0.904842,0.909756,0.913836,0.924468,0.931006,0.937543,0.944899,0.951437,0.957974,0.964511,0.971868,0.978405,0.984943,0.991494,0.996394],"windows":[[0.03017241379310345,0.05890804597701149],[0.10344827586206896,0.13218390804597702],[0.1781609195402299,0.20402298850574713],[0.23419540229885058,0.2543103448275862],[0.3103448275862069,0.34051724137931033],[0.367816091954023,0.3879310344827586],[0.4324712643678161,0.4583333333333333],[0.5,0.5387931034482759],[0.6508620689655172,0.6795977011494253],[0.7169540229885057,0.7456896551724138],[0.7873563218390804,0.8146551724137931],[0.8836206896551724,0.9137931034482759]]}]},"7":{"source":"west-face","levels":[{"slats":[0.003986,0.012937,0.021888,0.031818,0.040769,0.049738,0.057692,0.070612,0.082552,0.094493,0.101451,0.107413,0.113374,0.119353,0.125315,0.131276,0.144213,0.150175,0.162115,0.174056,0.186976,0.192955,0.198916,0.204878,0.211853,0.217815,0.223776,0.229755,0.241678,0.254615,0.266556,0.278479,0.291416,0.303339,0.316276,0.328217,0.34014,0.353077,0.360035,0.365017,0.395839,0.401818,0.40778,0.420699,0.426678,0.438601,0.450542,0.463479,0.469441,0.475402,0.481381,0.487343,0.493304,0.50028,0.506241,0.512203,0.518182,0.531101,0.543042,0.554983,0.562937,0.567902,0.573881,0.579843,0.585804,0.598741,0.603706,0.610664,0.622605,0.634545,0.647465,0.653444,0.659406,0.665367,0.671346,0.678304,0.684266,0.690245,0.696206,0.702168,0.715105,0.727045,0.738969,0.746923,0.751906,0.757867,0.763846,0.769808,0.775769,0.782727,0.788706,0.794668,0.806608,0.81257,0.818531,0.825507,0.831469,0.83743,0.843409,0.849371,0.855332,0.862308,0.868269,0.874231,0.88021,0.886171,0.893129,0.899108,0.90507,0.911031,0.91701,0.947832,0.953811,0.959773,0.972692,0.978671,0.995577],"windows":[[0.22727272727272727,0.3968531468531469],[0.5174825174825175,0.5734265734265734],[0.6923076923076923,0.7622377622377622],[0.9143356643356644,0.951048951048951]]},{"slats":[0.003986,0.009948,0.016906,0.021888,0.028846,0.034808,0.040769,0.046748,0.05271,0.061661,0.06764,0.074598,0.079563,0.091503,0.103444,0.110402,0.116364,0.128304,0.135262,0.141224,0.147203,0.153164,0.159126,0.166101,0.171066,0.184003,0.195927,0.202902,0.207867,0.220804,0.226766,0.232727,0.238706,0.245664,0.251626,0.258584,0.263566,0.275507,0.288427,0.294388,0.300367,0.31229,0.319266,0.325227,0.331189,0.338164,0.343129,0.350087,0.356066,0.36799,0.37993,0.386888,0.392867,0.40479,0.410769,0.416731,0.422692,0.430647,0.435629,0.442587,0.44757,0.46049,0.47243,0.479388,0.484353,0.49729,0.503252,0.509231,0.515192,0.52215,0.528129,0.534091,0.540052,0.551993,0.56493,0.570892,0.576853,0.588794,0.594755,0.601713,0.607692,0.613654,0.619615,0.625594,0.631556,0.644493,0.656416,0.663392,0.668357,0.681294,0.687255,0.693217,0.699196,0.705157,0.712115,0.718094,0.724056,0.735997,0.748916,0.754895,0.760857,0.772797,0.778759,0.785717,0.791678,0.798654,0.803619,0.80958,0.816556,0.828479,0.84042,0.847378,0.85236,0.86528,0.879213,0.885175,0.891136,0.897115,0.904073,0.916014,0.927937,0.940874,0.952815,0.964738,0.977675,0.989615],"windows":[[0.07517482517482517,0.11538461538461539],[0.17132867132867133,0.20804195804195805],[0.26048951048951047,0.29895104895104896],[0.3548951048951049,0.3951048951048951],[0.4493006993006993,0.48951048951048953],[0.5402097902097902,0.5786713286713286],[0.6328671328671329,0.6713286713286714],[0.7237762237762237,0.7604895104895105],[0.8164335664335665,0.8548951048951049]]}]},"6":{"source":"1","levels":[{"slats":[0.004101,0.012266,0.022518,0.034784,0.045036,0.057302,0.083885,0.096187,0.106403,0.118705,0.128921,0.141187,0.151439,0.163705,0.173957,0.186223,0.196439,0.221007,0.231259,0.253741,0.276259,0.298777,0.311043,0.321295,0.333561,0.343813,0.354029,0.366295,0.376547,0.401079,0.423597,0.446115,0.458381,0.468633,0.478849,0.491151,0.501367,0.513633,0.523885,0.536151,0.558669,0.568885,0.591403,0.613921,0.636439,0.648705,0.658957,0.671223,0.681439,0.693741,0.703957,0.716259,0.726475,0.738741,0.748993,0.761259,0.771511,0.783777,0.793993,0.861547,0.884029,0.947482],"windows":[[0.3920863309352518,0.4676258992805755],[0.7949640287769785,0.8597122302158273]]},{"slats":[0.004101,0.012266,0.028633,0.038885,0.063453,0.083885,0.106403,0.120755,0.128921,0.141187,0.151439,0.163705,0.173957,0.186223,0.196439,0.208741,0.231259,0.253741,0.276259,0.290576,0.298777,0.311043,0.321295,0.333561,0.343813,0.354029,0.366295,0.376547,0.401079,0.423597,0.446115,0.458381,0.468633,0.478849,0.491151,0.501367,0.513633,0.523885,0.536151,0.546403,0.568885,0.591403,0.613921,0.628237,0.636439,0.648705,0.658957,0.671223,0.681439,0.693741,0.703957,0.716259,0.738741,0.748993,0.771511,0.796043,0.806295,0.818561,0.828777,0.839029,0.851295,0.861547,0.873813,0.884029,0.896331,0.906547,0.918849,0.929065,0.941331,0.963849,0.976151,0.988417],"windows":[[0.06115107913669065,0.12949640287769784],[0.23381294964028776,0.3057553956834532],[0.39928057553956836,0.4748201438848921],[0.564748201438849,0.6438848920863309],[0.7446043165467626,0.802158273381295]]}]},"1":{"source":"east-face","levels":[{"slats":[0.005022,0.020044,0.035066,0.055154,0.072687,0.112775,0.130308,0.150352,0.170441,0.187974,0.208018,0.917269,0.939824,0.959868],"windows":[]},{"slats":[0.005022,0.020044,0.04511,0.065154,0.085198,0.102731,0.122819,0.142863,0.160396,0.180441,0.200485,0.218018,0.238106,0.255639,0.288194,0.328326,0.365903,0.40348,0.443612,0.481189,0.501233,0.528811,0.548855,0.566388,0.586432,0.61652,0.634053,0.664141,0.681674,0.701718,0.731806,0.749339,0.769383,0.789427,0.817004,0.837048,0.854581,0.88467,0.912247,0.932291,0.962379,0.979912],"windows":[[0.2555066079295154,0.46255506607929514]]}]}};
