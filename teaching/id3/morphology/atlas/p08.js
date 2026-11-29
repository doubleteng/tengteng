window.ATLAS[8] = {
  "initialYaw": -2.3,
  "name": "MuCEM · J4",
  "architect": "Rudy Ricciotti with Roland Carta",
  "location": "Marseille, France",
  "material": "Precast concrete",
  "summary": "A visitor on the ramp stands between two concrete systems. Branching columns carry the exhibition floors. A separate lattice filters the light and carries its own weight to the ground.",
  "scaleNote": "The 52 m exhibition square sits inside the 72 m envelope. Frame lines, sunscreen mullion locations and roof metalwork spacing are schematic. The published 23 m beams meet the sides of an approximately 6 m central band. Two occupied gallery levels sit below roofs at different heights in section C.",
  "sourceNotes": [
    "Structure_Axon.jpg separates the floor, gallery edge, ramp and screen. Y_Column_Details.jpg follows the changing section through the fork.",
    "Mazzacane et al. document the construction sequence, column family and independent screen. The geometric lattice here represents connectivity without reproducing an individual casting.",
    "Lamoureux & Ricciotti: execution drawing and site photographs, pp. 4 and 6. The sheet counts 36 UHPC roof brackets. Beam density and regional layout are sampled; the model follows the hinge and back-tie principle."
  ],
  "references": [
    {
      "title": "MuCEM · J4",
      "url": "https://mucem.org/en/mucem-can-be-visited-on-three-unique-sites/j4/"
    },
    {
      "title": "Mazzacane et al. · UHPFRC construction paper",
      "url": "https://www.afgc.asso.fr/app/uploads/2014/01/pp-3-16-Mazzacane.pdf"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/14zaLtUfaMkImdVLAl5hy5MmT3c-J25HY"
    }
  ],
  "chapters": [
    {
      "title": "Two routes through the museum",
      "body": "Visitors can circulate around the enclosed exhibition halls on a ramp with views of the port. In section the open route occupies the interval between the glazed room and the sea-facing screen.",
      "look": "Follow a ramp segment around a corner. Which layer must it cross to reach a gallery?",
      "source": "North_Elevation___Section.jpg · Second_Floor_Plan.jpg"
    },
    {
      "title": "Three concrete load paths",
      "body": "Prestressed precast beams carry gallery floors to interior walls and perimeter ring beams. Branching UHPFRC columns support the ring beams. The ramp hangs from roof brackets, while the sunscreen stacks under its own weight.",
      "look": "At the south edge, trace a floor beam, ramp hanger and lattice strand to three different supports.",
      "source": "Structure_Axon.jpg · West_Façade_Details.jpg · Mazzacane et al., pp. 3–16"
    },
    {
      "title": "A family of column ends",
      "body": "The fabricator describes straight, conical, Y and N molds. Combining them let the architects move individual branches while maintaining positions for beam and column connections at each level.",
      "look": "Isolate the Y unit. Compare the footprint of its trunk with the two locations where it meets the beam.",
      "source": "Columns_Details.jpg · Y_Column_Details.jpg"
    },
    {
      "title": "The ring links unequal branches",
      "body": "A continuous perimeter beam collects reactions from the regular floor members and carries them to more widely spaced column heads. A floor seam and a branch axis need not coincide.",
      "look": "Look along one edge beam. Mark the beam ends on one side and the column heads below.",
      "source": "Structure_Axon.jpg · West_Elevation.jpg"
    },
    {
      "title": "A porous square inside a square",
      "body": "The south and west screens extend above the facade onto the roof. Their fine pattern reads across the larger intervals of the columns and ramp. The public promenade occupies the changing depth between them.",
      "look": "Rotate from a screened side toward an open side and locate the same gallery floor on both.",
      "source": "Roof_Plan.jpg · West_Façade_Details.jpg"
    },
    {
      "title": "Erection around a propped floor",
      "body": "The builder set floor elements on props and poured the perimeter ring. Crews then placed the columns between established ring levels and keyed the contacts. Load transfer preceded prestressing.",
      "look": "Trace the sequence from a propped floor to its permanent column contact.",
      "source": "Mazzacane et al., The Builder’s Perspective, §2.3"
    }
  ],
  "focus": {
    "bay": [
      13,
      43.3,
      4,
      14
    ],
    "joint": [
      5.85,
      0,
      6.5,
      1.6
    ]
  },
  "callouts": [
    {
      "at": [
        26,
        -2.5,
        2.5
      ],
      "title": "Two suspended public walks",
      "body": "Two rising paths wrap the exhibition block and reach the terrace.",
      "chapter": 0
    },
    {
      "at": [
        26,
        13,
        12.3
      ],
      "title": "Interior floor support",
      "body": "Gallery floor beams run from this support zone toward the ring.",
      "chapter": 1
    },
    {
      "at": [
        4.33,
        0,
        2
      ],
      "title": "Fork in the column",
      "body": "Two branches rise from one lower trunk.",
      "chapter": 2
    },
    {
      "at": [
        5.85,
        0,
        6.55
      ],
      "title": "Ring beam and column head",
      "body": "The floor-level collector links the column ends.",
      "chapter": 3
    },
    {
      "at": [
        -5,
        13,
        8.2
      ],
      "title": "Sea-facing lattice",
      "body": "The screen rises beyond the suspended public walkway.",
      "chapter": 4
    },
    {
      "at": [
        5.85,
        0,
        6.4
      ],
      "title": "Column end and beam",
      "body": "The permanent joint worked only after staged transfer from the props.",
      "chapter": 5
    }
  ],
  build(g) {

    const api=g;
    const xy=v=>v<0?v*10/6:v>48?52+(v-48)*10/6:v*52/48;
    const scale=p=>[xy(p[0]),xy(p[1]),p[2]*18/22];
    const unitSize=(c,s)=>[xy(c[0]+s[0]/2)-xy(c[0]-s[0]/2),xy(c[1]+s[1]/2)-xy(c[1]-s[1]/2),s[2]*18/22];
    g={beam:(a,b,...rest)=>api.beam(scale(a),scale(b),...rest),box:(c,s,...rest)=>api.box(scale(c),unitSize(c,s),...rest),zone:(c,s,n)=>api.zone(scale(c),unitSize(c,s),n)};
    const beam = (...a) => g.beam(...a);
    const stations = [0, 8, 16, 24, 32, 40, 48];
    const heights = [0, 8, 15, 22];
    const perimeter = (side, t, z) => [[t,0,z],[48,t,z],[48-t,48,z],[0,48-t,z]][side];
    g.box([24,24,-.2],[49,49,.4],'plate','Gallery base',1);
    for(const x of [23,29])for(let bay=0;bay<6;bay++)
      for(const [lo,hi] of [[0,6.55],[6.55,x===23?12.27:16.2]])
        api.box([x,(bay+.5)*52/6,(lo+hi)/2],[.40,52/6,hi-lo],'core','Interior gallery support wall',1);
    // Trace a documented elevation in pixel stations so major trunks
    // remain aligned across the three ring beams. The other elevations
    // use this family as a sampled setting-out, without invented forks.
    const station=(pixel)=>(pixel-54)*48/903;
    const axes=[
      [[80,80],[95,95],[137,123,158],[190,183,209],[236,236],[252,252],[309,309],[353,334,361],[397,386,421],[444,444],[513,513],[566,566],[598,589,617],[650,650],[679,674,700],[722,722],[769,746,781],[804,804],[839,839],[882,882],[921,906,933]],
      [[80,80],[95,95],[123,115],[158,158],[183,183],[209,209],[236,236],[252,252],[309,287,324],[334,334],[361,361],[386,372,407],[421,421],[444,440,467],[513,491,528],[566,566],[589,589],[617,605,639],[650,650],[674,674],[700,700],[722,722],[746,746],[781,774,790],[804,804],[839,836,861],[882,882],[906,906],[933,933]],
      [[80,78],[95,95],[115,115],[132,132],[158,158],[183,183],[209,201,217],[236,236],[252,245,275],[287,287],[324,324],[334,334],[361,361],[372,372],[407,407],[421,421],[440,440],[467,457,478],[491,491],[528,520,549],[566,566],[589,589],[605,605],[639,639],[650,650],[674,674],[700,700],[722,722],[746,738,756],[774,774],[790,790],[804,804],[836,811,850],[861,861],[882,882],[906,907],[933,928,956]]
    ];
    const posts=(a,b,ra,rb,name)=>{
      const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
      const t=Math.hypot(dx,dy),u=t>1e-5?[-dy/t,dx/t,0]:[1,0,0];
      const v=[-dz*u[1]/len,dz*u[0]/len,(dx*u[1]-dy*u[0])/len],vertices=[];
      for(const [center,r] of [[a,ra],[b,rb]])for(let k=0;k<8;k++){
        const q=k*Math.PI/4;vertices.push(center.map((n,j)=>n+r*(u[j]*Math.cos(q)+v[j]*Math.sin(q))));
      }
      const faces=Array.from({length:8},(_,k)=>[k,(k+1)%8,8+(k+1)%8,k+8]);
      faces.push([7,6,5,4,3,2,1,0],[8,9,10,11,12,13,14,15]);api.mesh(vertices,faces,'support',name,2,{closed:true});
    };
    for(let side=0;side<4;side++)for(let level=0;level<3;level++){
      const lo=heights[level],hi=heights[level+1],pt=(x,z)=>scale(perimeter(side,station(x),z));
      for(let t=0;t<48;t+=8)beam(perimeter(side,t,hi),perimeter(side,t+8,hi),.61,.80,'primary','Continuous perimeter ring beam, analysis strip',3);
      for(const [x,...ends] of axes[level]){
        if(ends.length===1){
          posts(pt(x,lo),pt(ends[0],hi),.22,.17,Math.abs(x-ends[0])>4?'Inclined family member':'Straight facade column');
          continue;
        }
        const fork=lo+(hi-lo)*.34;
        posts(pt(x,lo),pt(x,fork),.27,.23,'Trunk of Y column');
        for(const end of ends)posts(pt(x,fork),pt(end,hi),.20,.16,'Prestressed Y branch');
      }
    }
    // The engineer's prestressed members span 23 m to either edge of
    // the service band. Section C has two gallery floors and unequal roofs.
    for(const [x0,x1,roof] of [[0,23,12.27],[29,52,16.2]]){
      for(const z of [6.55,roof]){
        for(let rib=0;rib<40;rib++){
          const y=(rib+.5)*1.30;
          api.beam([x0,y,z-.25],[x1,y,z-.25],.38,.60,'secondary','Prestressed gallery floor beam',2);
        }
        for(let strip=0;strip<24;strip++)api.box([(x0+x1)/2,(strip+.5)*52/24,z+.08],[23,52/24,.16],'plate','Gallery floor tributary strip',2);
      }
      for(const [a,b] of [[0,6.55],[6.55,roof]])api.zone([(x0+x1)/2,26,(a+b)/2],[22.5,51.2,b-a-.36],'Museum gallery volume');
    }
    for(const h of [6.55,12.27])api.box([26,26,h],[5.99,52,.20],'plate','Central access band',2);
    for(let i=0;i<6;i++)api.beam([52,52*i/6,16.2],[52,52*(i+1)/6,16.2],.65,.78,'primary','High gallery roof perimeter bearing',3);
    // The exhibition square is offset within the 72 m envelope by an occupied L on its landward sides.
    for(const [cx,cy,sx,sy] of [[30.95,61.7,72,10.6],[61.7,25.75,10.6,61.5]]){
      for(let j=0;j<=5;j++){
        api.box([cx,cy,j*3.6],[sx,sy,.23],'plate','Administration wing floor field',4);
        if(j<5)api.zone([cx,cy,j*3.6+1.8],[sx-.5,sy-.5,3.18],'Landward administration wing');
      }
    }
    for(const alongX of [true,false]){
      const point=(t,n,z)=>alongX?[t,n,z]:[n,t,z];
      for(let j=0;j<5;j++)for(let t=-4.5;t<67;t+=7.1)
        api.beam(point(t,66.7,j*3.6),point(t,66.7,(j+1)*3.6),.32,.34,'support','Landward wing perimeter support, schematic',2);
      for(const t of [10,36])api.beam(point(t,60.5,9),point(t+3.6,60.5,9),.25,18,'core','Administration interior wall, schematic',1);
    }
    const corners=[[-3.39,-3.39],[55.39,-3.39],[55.39,55.39],[-3.39,55.39]];
    for(let side=0;side<4;side++){
      const a=corners[side],b=corners[(side+1)%4], outward=[[0,-1],[1,0],[0,1],[-1,0]][side];
      const count=19, pt=(i,z)=>[a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count,z];
      for(let i=0;i<count;i++){
        const mid=pt(i+.5,18), foot=[mid[0]-outward[0]*3.39,mid[1]-outward[1]*3.39,18];
        if(i%2===1){
          const place=(distance,z)=>[foot[0]+outward[0]*distance,foot[1]+outward[1]*distance,z];
          // Figure 3 of the engineers' paper gives the solid haunch,
          // hinge, rear collector and the two separate suspension points.
          const lower=[[-7.90,17.80],[-4.0,17.65],[-1.56,17.16],[-.68,16.52],[-.25,13.55],[.22,13.55],[.68,16.43],[1.46,17.00],[2.27,17.24],[4.50,17.62],[6.10,17.72]];
          const top=[[-7.90,18],[6.10,18]];
          const profile=[...top,...lower.slice().reverse()];
          const tangent=[-outward[1],outward[0]];
          const pts=[-.14,.14].flatMap(delta=>profile.map(([x,z])=>{
            const p=place(x,z);
            return [p[0]+tangent[0]*delta,p[1]+tangent[1]*delta,z];
          }));
          const n=profile.length,idx=profile.map((_,k)=>k);
          const faces=[idx.slice().reverse(),idx.map(k=>k+n),...idx.map(k=>[k,(k+1)%n,(k+1)%n+n,k+n])];
          api.mesh(pts,faces,'primary','Roof bracket supporting ramp hangers',2,{closed:true});
          for(const offset of [-.10,.10]){
            const upper=place(-3.88,17.65),lower=place(-3.88,13.90);
            for(const p of [upper,lower]){p[0]+=tangent[0]*offset;p[1]+=tangent[1]*offset;}
            api.beam(lower,upper,.065,.065,'joint','Twin rear tie to roof spreader',3);
          }
        }
        let low=18;
        for(let route=0;route<2;route++)for(let loop=0;loop<2;loop++){
          const segment=(side+2*route)%4+4*loop, z=18*(segment+i/count)/8, end=18*(segment+(i+1)/count)/8;
          api.beam(pt(i,z),pt(i+1,end),2.24,.18,'secondary','Peripheral ramp deck strip',3);
          low=Math.min(low,(z+end)/2);
        }
        if(i>0&&i<count-1)for(const width of [-1.11,1.11])api.beam([mid[0]+outward[0]*width,mid[1]+outward[1]*width,low],[mid[0]+outward[0]*width,mid[1]+outward[1]*width,18],.055,.055,'secondary','Ramp hanger',3);
      }
    }
    // The engineer’s façade elevation and roof setting-out use vertical
    // 3 x 6 m facade panels. Vertices below trace one published pattern
    // (sheet 3). The panel catalogue is represented by this one sample.
    const patternVertices=[[0.01,1.0],[0.032,0.889],[0.037,0.939],[0.048,0.962],[0.051,0.984],[0.074,0.989],[0.081,0.982],[0.162,0.989],[0.271,0.935],[0.183,0.962],[0.198,0.931],[0.162,0.943],[0.144,0.927],[0.059,0.866],[0.037,0.847],[0.081,0.762],[0.054,0.747],[0.08,0.736],[0.177,0.82],[0.206,0.786],[0.211,0.808],[0.337,0.893],[0.358,0.862],[0.382,0.874],[0.296,0.889],[0.323,0.92],[0.265,0.766],[0.199,0.747],[0.154,0.698],[0.183,0.686],[0.331,0.736],[0.279,0.682],[0.323,0.674],[0.368,0.757],[0.404,0.728],[0.417,0.759],[0.399,0.82],[0.442,0.808],[0.428,0.858],[0.463,0.717],[0.507,0.724],[0.545,0.678],[0.553,0.713],[0.609,0.793],[0.588,0.815],[0.603,0.789],[0.626,0.789],[0.61,0.759],[0.647,0.774],[0.662,0.801],[0.618,0.816],[0.661,0.835],[0.522,0.805],[0.532,0.831],[0.581,0.833],[0.625,0.609],[0.44,0.682],[0.375,0.674],[0.382,0.659],[0.265,0.659],[0.473,0.54],[0.398,0.556],[0.418,0.533],[0.382,0.544],[0.324,0.644],[0.125,0.675],[0.043,0.705],[0.0,0.734],[0.039,0.674],[0.185,0.655],[0.199,0.674],[0.081,0.67],[0.104,0.697],[0.059,0.648],[0.0,0.564],[0.037,0.498],[0.0,0.521],[0.0,0.483],[0.039,0.467],[0.0,0.422],[0.038,0.429],[0.077,0.464],[0.081,0.484],[0.226,0.621],[0.287,0.594],[0.243,0.59],[0.255,0.563],[0.184,0.567],[0.103,0.57],[0.09,0.525],[0.243,0.476],[0.301,0.465],[0.309,0.487],[0.523,0.567],[0.499,0.594],[0.484,0.563],[0.515,0.55],[0.668,0.544],[0.61,0.568],[0.638,0.521],[0.882,0.832],[0.816,0.839],[0.839,0.816],[0.911,0.808],[0.919,0.824],[0.853,0.882],[0.708,0.724],[0.75,0.74],[0.735,0.77],[0.788,0.732],[0.794,0.751],[0.838,0.727],[0.801,0.716],[0.772,0.713],[0.816,0.702],[0.84,0.69],[0.846,0.632],[0.882,0.69],[0.809,0.636],[0.757,0.636],[0.765,0.613],[0.715,0.617],[0.742,0.663],[0.727,0.816],[0.691,0.612],[0.652,0.674],[0.743,0.536],[0.676,0.517],[0.766,0.513],[0.816,0.464],[0.779,0.559],[0.853,0.444],[0.889,0.429],[0.904,0.461],[0.898,0.379],[0.758,0.46],[0.662,0.594],[0.5,0.521],[0.454,0.464],[0.258,0.494],[0.191,0.485],[0.059,0.502],[0.103,0.498],[0.103,0.43],[0.079,0.418],[0.142,0.402],[0.096,0.383],[0.103,0.356],[0.331,0.418],[0.319,0.387],[0.366,0.395],[0.419,0.418],[0.412,0.395],[0.529,0.472],[0.554,0.456],[0.589,0.487],[0.625,0.472],[0.507,0.402],[0.543,0.395],[0.559,0.379],[0.419,0.421],[0.353,0.378],[0.264,0.349],[0.273,0.398],[0.206,0.364],[0.603,0.33],[0.5,0.326],[0.596,0.303],[0.434,0.291],[0.449,0.349],[0.191,0.345],[0.082,0.326],[0.088,0.287],[0.118,0.334],[0.214,0.28],[0.14,0.305],[0.14,0.287],[0.0,0.295],[0.0,0.142],[0.03,0.207],[0.088,0.229],[0.033,0.23],[0.126,0.18],[0.044,0.188],[0.044,0.169],[0.081,0.151],[0.182,0.157],[0.213,0.249],[0.239,0.218],[0.257,0.272],[0.279,0.203],[0.299,0.28],[0.331,0.172],[0.199,0.178],[0.184,0.192],[0.103,0.11],[0.146,0.107],[0.213,0.138],[0.235,0.157],[0.293,0.088],[0.252,0.088],[0.287,0.065],[0.404,0.142],[0.368,0.115],[0.404,0.123],[0.382,0.158],[0.457,0.149],[0.441,0.126],[0.414,0.176],[0.471,0.207],[0.441,0.229],[0.39,0.28],[0.441,0.264],[0.426,0.115],[0.389,0.088],[0.373,0.245],[0.221,0.066],[0.221,0.079],[0.096,0.092],[0.061,0.103],[0.0,0.05],[0.036,0.057],[0.162,0.073],[0.176,0.05],[0.14,0.023],[0.051,0.01],[0.081,0.021],[0.135,0.0],[0.368,0.05],[0.299,0.0],[0.426,0.036],[0.486,0.0],[0.5,0.019],[0.559,0.084],[0.508,0.077],[0.544,0.066],[0.662,0.179],[0.589,0.172],[0.618,0.146],[0.596,0.353],[0.654,0.356],[0.631,0.364],[0.7,0.322],[0.712,0.368],[0.743,0.33],[0.743,0.29],[0.809,0.311],[0.767,0.318],[0.897,0.246],[0.816,0.249],[0.845,0.23],[0.89,0.169],[0.849,0.165],[0.868,0.142],[0.889,0.18],[0.853,0.192],[0.801,0.187],[0.784,0.272],[0.72,0.299],[0.647,0.33],[0.684,0.276],[0.611,0.287],[0.603,0.261],[0.766,0.253],[0.677,0.295],[0.662,0.295],[0.691,0.165],[0.677,0.157],[0.623,0.188],[0.618,0.111],[0.582,0.126],[0.551,0.108],[0.647,0.085],[0.685,0.092],[0.779,0.057],[0.735,0.046],[0.765,0.035],[0.934,0.073],[0.625,0.017],[0.757,0.023],[0.684,0.0],[0.946,0.0],[0.943,0.261],[0.996,0.268],[0.998,0.291],[0.949,0.552],[0.998,0.487],[0.998,0.579],[0.952,0.705],[0.998,0.713],[0.955,0.755],[0.919,0.966],[0.948,1.0],[0.89,0.984],[0.824,0.985],[0.865,1.0],[0.684,1.0],[0.426,0.981],[0.493,0.981],[0.463,0.999],[0.545,0.943],[0.493,0.916],[0.529,0.904],[0.574,0.924],[0.58,0.95],[0.684,0.977],[0.632,0.938],[0.676,0.931],[0.76,0.962],[0.779,0.939],[0.809,0.954],[0.919,0.92],[0.735,0.907],[0.685,0.897],[0.478,0.885],[0.111,0.912],[0.088,0.858],[0.0,0.771],[0.221,0.856],[0.301,0.855],[0.449,0.9],[0.326,0.847],[0.33,0.77],[0.243,0.747],[0.296,0.743],[0.581,0.728],[0.568,0.762],[0.574,0.609],[0.529,0.628],[0.396,0.59],[0.397,0.514],[0.088,0.652],[0.044,0.581],[0.059,0.494],[0.315,0.617],[0.353,0.518],[0.326,0.548],[0.581,0.586],[0.795,0.858],[0.963,0.847],[0.868,0.805],[0.809,0.774],[0.721,0.702],[0.743,0.582],[0.816,0.444],[0.934,0.39],[0.765,0.437],[0.522,0.494],[0.478,0.483],[0.176,0.46],[0.141,0.471],[0.18,0.402],[0.36,0.364],[0.5,0.272],[0.265,0.298],[0.111,0.264],[0.147,0.23],[0.316,0.303],[0.272,0.315],[0.544,0.203],[0.478,0.112],[0.176,0.015],[0.684,0.402],[0.846,0.33],[0.905,0.268],[0.949,0.165],[0.68,0.299],[0.647,0.322],[0.728,0.188],[0.743,0.072],[0.928,0.088],[0.625,0.058],[0.714,0.023],[0.928,0.307],[0.919,0.743],[0.919,0.762],[0.559,0.98],[0.963,0.931],[0.809,0.892],[0.176,0.851],[0.125,0.843],[0.044,0.793],[0.118,0.79],[0.654,0.705],[0.449,0.625],[0.05,0.556],[0.238,0.529],[0.957,0.816],[0.912,0.705],[0.941,0.613],[0.897,0.322],[0.815,0.41],[0.683,0.487],[0.602,0.487],[0.059,0.268],[0.147,0.249],[0.25,0.18],[0.346,0.069],[0.596,0.211],[0.404,0.054],[0.662,0.372],[0.92,0.222],[0.956,0.219],[0.964,0.199],[0.686,0.203],[0.647,0.238],[0.735,0.126],[0.793,0.073],[0.964,0.057],[0.61,0.974],[0.97,0.9],[0.934,0.889],[0.301,0.946],[0.265,0.977],[0.613,0.678],[0.426,0.586],[0.176,0.617],[0.998,0.774],[0.971,0.781],[0.923,0.686],[0.934,0.632],[0.963,0.498],[0.692,0.46],[0.507,0.352],[0.199,0.218],[0.346,0.088],[0.522,0.126],[0.287,0.026],[0.95,0.138],[0.816,0.122],[0.809,0.1],[0.998,0.054],[0.743,0.882],[0.309,0.972],[0.61,0.831],[0.133,0.605],[0.946,0.663],[0.794,0.586],[0.963,0.475],[0.957,0.425],[0.853,0.109],[0.949,0.115],[0.647,0.858],[0.184,0.617],[0.243,0.027],[0.559,0.854],[0.868,0.548],[0.361,0.299],[0.897,0.023],[0.468,0.954],[0.434,0.958],[0.997,0.954],[0.412,0.935],[0.596,0.487],[0.998,0.23],[0.441,0.522],[0.714,0.433],[0.839,0.36],[0.998,0.425],[0.956,0.87]];
    const patternFaces=[[0,1,2],[0,3,4],[5,6,7],[8,9,10],[11,10,9],[9,7,6],[6,4,3],[12,3,2],[1,13,2],[13,1,14],[15,16,17],[18,19,20],[21,22,23],[24,22,21],[24,21,25],[26,20,19],[27,15,17],[27,28,29],[30,31,32],[33,34,35],[36,37,38],[34,39,35],[40,41,42],[43,44,45],[46,45,47],[46,48,49],[50,49,51],[52,45,44],[53,44,54],[55,42,41],[39,34,56],[56,57,58],[32,58,57],[59,32,31],[60,61,62],[62,61,63],[32,59,64],[65,29,28],[66,17,16],[67,68,66],[29,69,70],[71,65,72],[71,68,73],[74,73,68],[75,76,77],[78,75,77],[78,79,80],[78,81,82],[69,83,59],[84,85,86],[87,86,85],[88,89,87],[90,91,92],[93,94,95],[60,96,95],[97,98,99],[100,101,102],[100,103,104],[101,100,105],[106,107,108],[107,109,110],[111,109,112],[106,113,107],[112,114,111],[115,111,114],[115,116,117],[116,115,118],[118,119,120],[121,119,122],[49,108,123],[55,124,125],[126,97,127],[128,129,130],[131,132,133],[134,132,131],[135,129,128],[99,127,97],[124,55,136],[96,60,137],[138,92,91],[139,140,90],[141,142,89],[143,80,144],[145,146,147],[148,149,150],[151,150,152],[153,154,155],[156,155,154],[154,157,158],[159,158,157],[148,151,160],[161,152,150],[162,149,163],[163,164,162],[165,166,167],[168,166,169],[170,162,164],[79,146,144],[144,80,79],[171,172,173],[174,175,176],[176,175,172],[172,171,177],[177,178,179],[180,181,179],[182,183,184],[182,185,186],[187,188,189],[189,190,191],[192,191,190],[182,193,194],[186,195,196],[186,197,198],[199,198,197],[199,200,201],[202,203,204],[203,202,205],[206,202,207],[208,209,210],[211,210,212],[213,204,214],[192,205,215],[216,200,217],[218,195,219],[178,183,179],[184,178,219],[219,220,221],[222,223,216],[224,223,222],[225,221,220],[226,225,227],[228,229,230],[230,231,232],[233,234,235],[236,237,238],[239,240,241],[240,242,243],[242,244,243],[245,246,247],[248,249,250],[251,252,253],[252,254,255],[256,255,250],[246,245,257],[244,242,258],[240,239,259],[260,261,262],[245,260,263],[258,264,260],[261,260,265],[266,236,267],[237,236,268],[269,270,271],[269,272,273],[274,275,276],[277,274,276],[275,273,272],[234,233,271],[232,231,278],[279,280,281],[282,283,284],[285,286,287],[288,289,290],[291,292,293],[294,295,296],[297,298,299],[300,301,302],[300,303,304],[305,306,307],[308,309,310],[311,310,309],[312,309,308],[313,306,303],[306,304,303],[314,302,301],[3,0,2],[8,10,24],[11,6,3],[12,2,315],[316,13,14],[14,1,317],[16,15,317],[318,20,319],[320,21,23],[22,319,321],[20,26,322],[15,27,26],[27,29,323],[31,30,324],[52,37,35],[40,35,39],[40,42,325],[44,43,50],[48,46,47],[108,49,48],[326,47,45],[327,41,328],[57,56,34],[64,58,32],[329,64,61],[330,62,63],[17,72,28],[16,67,66],[331,65,71],[68,71,66],[73,74,332],[141,76,75],[75,78,333],[81,78,80],[334,85,84],[85,88,87],[139,335,336],[94,93,337],[96,137,98],[338,101,105],[339,100,104],[340,100,102],[110,108,107],[108,110,341],[109,111,110],[114,113,122],[117,111,115],[116,118,120],[113,342,122],[343,124,136],[126,127,128],[135,344,129],[129,131,133],[132,134,345],[346,344,135],[98,97,136],[347,137,348],[92,138,348],[349,140,350],[350,142,82],[80,143,350],[145,147,351],[149,148,163],[156,154,158],[152,157,151],[159,152,239],[352,152,161],[352,149,162],[166,168,353],[171,146,79],[147,171,173],[175,174,354],[355,176,172],[177,179,181],[180,179,356],[185,182,184],[354,357,358],[198,193,186],[197,186,196],[200,199,197],[205,202,208],[359,210,209],[208,206,209],[213,214,360],[204,203,214],[200,216,201],[183,178,184],[219,221,218],[217,222,216],[223,224,361],[221,225,226],[238,237,270],[242,240,259],[362,243,346],[363,243,244],[363,247,246],[249,248,364],[254,252,251],[365,251,253],[263,257,245],[366,242,367],[165,367,259],[265,260,264],[368,236,266],[236,238,267],[272,269,271],[275,274,369],[274,277,370],[273,275,369],[233,235,371],[372,232,278],[282,284,373],[374,290,375],[376,299,298],[303,300,302],[305,307,308],[308,310,294],[310,311,377],[309,312,378],[306,313,307],[0,4,5],[25,8,24],[6,11,9],[379,12,315],[316,14,380],[381,14,317],[381,15,382],[38,23,36],[22,321,33],[323,26,27],[34,33,30],[37,52,53],[41,40,39],[50,43,46],[383,47,325],[384,56,58],[58,64,329],[17,66,72],[71,73,331],[385,332,74],[89,76,141],[333,78,82],[334,84,336],[86,87,386],[98,93,96],[339,104,387],[100,340,103],[108,341,102],[113,114,112],[111,117,388],[389,116,120],[121,122,342],[124,343,121],[130,126,128],[131,129,344],[345,134,390],[344,346,391],[127,99,392],[153,348,138],[142,350,140],[349,143,145],[145,351,349],[155,156,393],[157,152,159],[169,152,352],[149,352,161],[146,171,147],[189,174,187],[177,181,394],[395,180,356],[193,182,186],[193,198,396],[397,199,201],[206,208,202],[210,359,398],[360,206,207],[207,213,360],[397,399,214],[195,184,219],[222,217,196],[227,224,226],[243,400,240],[247,363,244],[282,401,402],[401,255,254],[251,365,403],[260,245,258],[242,366,258],[167,265,367],[404,260,405],[406,267,238],[406,269,273],[407,369,274],[408,370,277],[276,275,279],[275,233,371],[280,372,278],[376,298,300],[376,304,409],[296,308,294],[410,311,411],[307,313,312],[7,0,5],[8,412,413],[379,10,11],[379,315,316],[15,381,317],[35,36,33],[33,321,322],[324,26,323],[322,30,33],[45,52,326],[326,40,325],[49,50,46],[383,325,414],[56,384,328],[61,415,329],[65,28,72],[65,331,416],[88,332,385],[142,333,82],[86,386,139],[93,98,337],[417,387,418],[102,341,340],[110,111,375],[388,117,419],[116,389,420],[119,121,120],[126,130,343],[129,133,421],[373,345,390],[348,153,347],[140,349,90],[143,349,350],[392,156,422],[241,159,239],[152,169,423],[170,147,173],[172,177,394],[187,356,424],[424,182,194],[193,396,190],[199,397,425],[210,211,208],[398,359,237],[206,360,426],[229,228,427],[195,218,196],[224,227,361],[243,362,400],[390,246,364],[401,254,402],[403,365,428],[264,258,366],[367,265,366],[260,404,368],[267,406,429],[406,273,430],[369,407,430],[431,370,408],[372,275,371],[304,376,300],[308,296,305],[432,312,313],[0,7,299],[413,412,433],[10,379,318],[379,316,380],[381,382,18],[26,324,322],[47,326,325],[434,50,51],[125,383,414],[94,328,384],[95,61,60],[69,29,65],[416,331,435],[333,142,141],[140,139,386],[55,337,98],[375,103,340],[375,111,374],[288,388,419],[436,420,389],[343,120,121],[437,343,130],[438,133,439],[160,138,148],[163,90,349],[166,423,169],[147,170,164],[172,394,355],[188,424,194],[192,190,396],[399,397,228],[353,212,262],[271,360,234],[228,230,399],[222,196,218],[229,361,227],[373,364,282],[401,282,248],[257,263,249],[236,368,404],[429,406,430],[440,407,441],[275,372,279],[296,376,409],[299,7,413],[299,433,297],[18,379,380],[19,18,382],[30,322,324],[52,44,53],[442,51,432],[61,95,415],[59,70,69],[443,416,435],[76,89,385],[92,139,90],[103,375,418],[420,436,419],[120,343,437],[90,163,148],[423,166,165],[358,162,170],[176,355,395],[192,396,203],[397,214,425],[360,271,426],[444,201,216],[248,282,364],[256,249,263],[256,368,266],[440,429,430],[280,279,372],[305,296,409],[433,299,413],[379,18,318],[36,35,37],[445,53,54],[51,442,434],[83,69,443],[332,88,435],[385,89,88],[335,139,92],[288,419,436],[446,437,130],[151,148,150],[265,167,261],[162,447,168],[180,395,355],[205,192,203],[425,214,203],[201,444,427],[249,256,250],[256,266,252],[279,281,448],[295,294,293],[298,297,449],[20,318,18],[23,38,320],[435,88,443],[63,335,330],[437,446,285],[138,160,153],[356,187,395],[192,215,447],[229,444,361],[255,256,252],[408,448,281],[291,293,294],[450,449,297],[318,319,24],[320,38,314],[83,443,88],[335,63,336],[285,446,421],[155,347,153],[188,187,424],[447,215,211],[444,229,427],[429,253,252],[408,281,431],[292,291,451],[452,449,450],[22,24,319],[301,320,314],[70,59,31],[286,285,421],[347,155,99],[174,189,354],[399,230,234],[253,429,440],[370,431,441],[451,291,377],[449,452,301],[8,25,412],[53,445,314],[64,59,334],[285,287,389],[99,155,453],[191,354,189],[234,230,232],[407,440,430],[428,431,454],[410,451,377],[452,412,25],[85,334,59],[393,99,453],[357,354,191],[235,234,232],[428,440,441],[311,410,377],[412,452,450],[334,336,63],[99,393,392],[162,357,447],[270,426,271],[431,428,441],[320,301,452],[62,330,455],[156,392,393],[357,162,358],[426,270,237],[428,454,403],[302,314,445],[455,330,348],[392,422,135],[211,168,447],[398,237,268],[402,403,454],[434,445,54],[137,455,348],[135,422,456],[212,168,211],[405,398,268],[402,454,282],[445,434,442],[455,137,60],[346,456,362],[168,212,353],[390,364,373],[313,442,432],[94,415,95],[261,353,262],[363,390,457],[312,432,378],[415,94,384],[398,405,262],[338,378,432],[328,94,327],[260,262,405],[41,327,55],[167,367,165],[337,55,327],[259,239,165],[136,55,98],[159,241,362],[414,55,125],[400,362,241],[342,383,125],[456,346,135],[383,342,106],[457,391,346],[113,106,342],[391,457,390],[108,48,106],[246,390,363],[49,123,338],[458,345,373],[101,338,123],[345,458,439],[378,338,105],[439,458,438],[378,105,411],[133,438,421],[411,105,459],[286,421,438],[410,411,459],[389,287,436],[339,410,459],[388,288,374],[410,339,417],[290,374,288],[387,417,339],[418,375,290],[290,417,418]];
    const panel=(map,label)=>api.mesh(patternVertices.map(([u,v])=>map(u,v)),patternFaces,'plate',label,4,{color:'#565c57'});
    const sea=(side,s,z)=>side===0?[s,-5,z]:[-5,s,z];
    // Mirror the sampled casting at its registered seams: the top of one
    // panel and the foot of the next bear at the same points of the lattice.
    // The facade bears on the basement perimeter; its lateral ties are separate.
    for(let side=0;side<2;side++){
      const inboard=(t,n,z)=>side===0?[t,n,z]:[n,t,z];
      const wall=side===0?[[31,-5,-3.755],[72,.36,7.51]]:[[-5,31,-3.755],[.36,72,7.51]];
      api.box(wall[0],wall[1],'core','Basement perimeter below self-bearing screen',1);
      for(let col=0;col<24;col++){
        const station=-5+3*col;
        for(let row=0;row<3;row++)
          panel((u,v)=>sea(side,station+3*(col%2?1-Math.min(1,u/.998):Math.min(1,u/.998)),6*(row+(row%2?1-v:v))),'UHPC perforated sea-facing screen panel');
        if(col===0)continue;
        // The built restraint is a two-ended rod between the joint holder
        // and the glazed-wall mullion. The hinge locations here are sampled.
        const innerStation=station<0?0:station>52&&station<56.4?52:station;
        api.beam(inboard(innerStation,0,0),inboard(innerStation,0,18),.10,.13,'secondary','Glazed-wall mullion receiving screen restraint',3);
        for(let row=0;row<3;row++){
          const j=col%2?.713:.734,z=6*(row+(row%2?1-j:j));
          api.beam(sea(side,station,z),inboard(innerStation,0,z+.38),.085,.085,'secondary','Articulated lateral restraint of sunscreen',3);
        }
      }
    }
    // Steel runners bear on the roof brackets. Shallow transverse rails
    // deliver panel reactions to the runners. Subframe setting-out is approximate.
    const hasPanel=(c,r)=>c>=0&&c<24&&r>=0&&r<12&&!((c>=5&&c<11&&r>=2&&r<8)||((c===8||c===9)&&r<2));
    for(let col=0;col<24;col++)for(let row=0;row<12;row++){
      if(!hasPanel(col,row))continue;
      const x=-5+3*col,y=-5+6*row;
      panel((u,v)=>[x+3*u,y+6*v,18.25],'UHPC perforated roof shade panel');
      const rail=yy=>api.beam([x,yy,18.1875],[x+3,yy,18.1875],.17,.125,'secondary','Metal bearing rail below roof lattice, schematic',3);
      rail(y);
      if(!hasPanel(col,row+1))rail(y+6);
      const runner=xx=>api.beam([xx,y,18.0625],[xx,y+6,18.0625],.16,.125,'secondary','Roof sunscreen support runner, schematic',3);
      if(col%2===0||!hasPanel(col-1,row))runner(x);
      if(!hasPanel(col+1,row))runner(x+3);
    }
    // The basement plan and museum level diagram locate a raked auditorium
    // in the sea-side quadrant beneath the low gallery, below entrance grade.
    api.box([30.9,30.9,-7.72],[71.8,71.8,.42],'plate','Lower museum floor under J4',4);
    const center=[1.1,1.15];
    for(let ring=0;ring<10;ring++){
      const r=4.3+ring*1.32,h=-7.51+(ring+1)*.29;
      for(let step=0;step<11;step++){
        const at=(k,rad)=>[center[0]+rad*Math.cos(k*Math.PI/22),center[1]+rad*Math.sin(k*Math.PI/22),h];
        const lower=p=>[p[0],p[1],h-.29];
        api.face([at(step,r),at(step+1,r),lower(at(step+1,r)),lower(at(step,r))],'plate','Auditorium tier riser',4);
        api.face([at(step,r),at(step,r+1.32),at(step+1,r+1.32),at(step+1,r)],'plate','Raked auditorium tier below gallery',4);
      }
    }
    api.zone([11.8,11.7,-4.05],[20.8,20.8,6.15],'Basement auditorium and public forum');

  }
};
