window.ATLAS[28] = {
  "name": "Southwest Neighborhood Library",
  "architect": "Perkins&Will",
  "location": "Washington, DC, United States",
  "material": "Mass timber",
  "summary": "A roof fold does two jobs. Its paired timber plates span a public room, and its repeated gable ends give the park frontage its profile.",
  "scaleNote": "The structural study repeats six representative folds. The fabricator reports modules up to 70 ft long and 20 ft wide. Floor openings, frame positions and overhangs are approximate.",
  "sourceNotes": [
    "The studio mass-timber axon separates the folded and flat portions of the roof. The level-two plan locates the reading areas, meeting rooms and open-to-below space.",
    "The 3D detail identifies the location of the joined ridge carriers. The engineer documents epoxied steel rods. Their count and embedment are omitted."
  ],
  "references": [
    {
      "title": "Studio precedent folder",
      "url": "https://drive.google.com/drive/folders/10sOD1i5CbZLFj4L0XBOzawQi6ZtKCAEO"
    },
    {
      "title": "StructureCraft · structural design and erection",
      "url": "https://structurecraft.com/projects/dc-southwest-library"
    },
    {
      "title": "Perkins&Will · architecture and park frontage",
      "url": "https://perkinswill.com/project/dc-public-library-southwest-library/"
    }
  ],
  "chapters": [
    {
      "title": "Read the library from the porch",
      "body": "A sheltered edge faces the park. Public reading, collaboration rooms and the upper STEAM lab occupy two levels. An opening in the upper floor lets the roof enter the lower-level experience.",
      "look": "Trace a route from the porch into the opening in the upper plate. Where does the roof first come into view?",
      "source": "Studio level-1-floor-plan.jpg, level-2-floor-plan.jpg and DC energy case study."
    },
    {
      "title": "Follow a folded plate to its supports",
      "body": "The two DLT slopes act as a folded unit. Ridge carriers and purlins belong to that unit. Glulam and steel support the superstructure, with separate hybrid braced frames handling lateral resistance.",
      "look": "Locate the two end bearings of one fold, then identify the separate line with diagonal bracing.",
      "source": "StructureCraft, Engineering Process and Fabrication."
    },
    {
      "title": "Identify the transportable bay",
      "body": "One gable pairs two prefabricated half modules. The documented maximum size is 70 ft by 20 ft. The long dimension follows the ridge, while the shorter dimension runs from valley to valley.",
      "look": "Is the long clear span parallel or perpendicular to the roof fold? Mark its two ends.",
      "source": "1 DC LIBRARY_Structure.docx, Erection."
    },
    {
      "title": "Join a fold to a flat roof",
      "body": "Successive gables meet at valleys, while a flat roof adjoins the edge of the folded field. Angled notches in the panels allow the flat DLT to slide beneath the sloping plate.",
      "look": "Find the boundary between flat and folded fields, then compare it with an internal valley.",
      "source": "StructureCraft, Erection. Studio library_mass timber diagram.jpg."
    },
    {
      "title": "Test the roofline against the room",
      "body": "The pleated edge gives the two-storey pavilion a legible rhythm from the park. Longer panels span beyond internal partitions, so one room can occupy several roof folds.",
      "look": "Count the ridges over a single open reading area. Which lines reach the floor?",
      "source": "Perkins&Will project description and studio library_elevations.jpg."
    },
    {
      "title": "Build two halves and lift one gable",
      "body": "A shop jig set the carriers. The half modules travelled separately to meet road-width limits. The team joined the halves on site and lifted the self-supporting gable in one piece.",
      "look": "Make a two-piece folded paper model. Mark the shop split and identify the piece lifted by the crane.",
      "source": "1 DC LIBRARY_Structure.docx, Fabrication and Erection."
    }
  ],
  "focus": {
    "bay": [-3, 0, 8.7, 12.3],
    "joint": [-15, 10.5, 11.5, 1.8]
  },
  "callouts": [
    {
      "at": [-15, 10.5, 11.5],
      "title": "Ridge junction",
      "body": "The two delivered halves combine at the ridge.",
      "chapter": 5
    },
    {
      "at": [-3, 0, 9.9],
      "title": "Gable bay",
      "body": "Follow the ridge to the two support lines.",
      "chapter": 2
    },
    {
      "at": [0, -12.9, 10.02],
      "title": "Flat roof interface",
      "body": "The flat panels meet the sloping field at its boundary.",
      "chapter": 3
    },
    {
      "at": [1, 3.6, 4.4],
      "title": "Floor opening",
      "body": "Remove the roof plate to see the open-to-below zone.",
      "chapter": 0
    },
    {
      "at": [20.6, 5.2, 2.1],
      "title": "Hybrid braced frame",
      "body": "Two vertical bracing planes turn the end corner. The steel diagonals meet the timber frame at floor or roof nodes. The diagram follows the end condition in the engineer’s axonometric.",
      "chapter": 1
    }
  ]
,
  build(api) {
    // The park frontage is at the top of the published level-two drawing.
    const world=p=>[p[0],-p[1],p[2]];
    const g={
      beam:(a,b,...args)=>api.beam(world(a),world(b),...args),
      face:(pts,...args)=>api.face(pts.map(world).reverse(),...args),
      zone:(p,size,name)=>api.zone(world(p),size,name),
      box:(p,size,...args)=>api.box(world(p),size,...args),
      mesh:(pts,faces,...args)=>api.mesh(pts.map(world),faces.map(f=>f.slice().reverse()),...args)
    };
    const width = 6, count = 6, front = -10.5, back = 7.6;
    const left = -18, rear = 12, edge = 10.02, high = 11.29, porch = -13.4;
    const beam = (a,b,w,d,r,n,s) => g.beam(a,b,w,d,r,n,s);
    const panel=(top,depth,name)=>{
      const lower=top.map(([x,y,z])=>[x,y,z-depth]);
      g.mesh([...lower,...top],[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'plate',name,4,{closed:true});
    };
    // The carrier's upper edge follows the lower face of the DLT. At the
    // ridge and valley its top has two slopes, one for each half-module.
    const roofZ=(x,y)=>{
      const phase=((x-left)/width)%1,fold=1-2*Math.abs(phase-.5);
      return edge+(high-edge)*fold+.34*(back-y)/(back-porch);
    };
    const carrier=(x,w,d,role,name,stage)=>{
      const sample=[x-w/2,x,x+w/2],pts=[];
      for(const y of [porch,back])for(const down of [d,0])for(const u of sample){
        const foldedX=Math.min(left+width*count,Math.max(left,u));
        pts.push([u,y,roofZ(foldedX,y)-.14-down]);
      }
      const faces=[[0,6,7,1],[1,7,8,2],[3,4,10,9],[4,5,11,10],
        [0,1,4,3],[1,2,5,4],[6,9,10,7],[7,10,11,8],[0,3,9,6],[2,8,11,5]];
      g.mesh(pts,faces,role,name,stage,{closed:true});
    };
    const deck=(a,b,c,d,z,name)=>{
      const top=[[a,c,z],[b,c,z],[b,d,z],[a,d,z]];
      if(z===0)g.face(top,'plate',name,4);
      else panel(top,z<5?.184:.140,name);
    };
    // The Level 01 and 02 plans share a 6 m structural interval (92 pixels in
    // these tracings). The public entrance is recessed at the west end of the
    // north wall. The east recess is a separate children's outdoor room.
    const plan=(u,v,z)=>[(u-634)*width/92,front+(v-187)*width/92,z];
    const wall=(a,c,name,height=3.85,z=0)=>
      beam(plan(...a,z+height/2),plan(...c,z+height/2),.15,height,'plate',name,4);
    const enclosed=[[301,260],[402,260],[402,187],[865,187],[865,260],
      [966,260],[966,532],[301,532]];
    g.face(enclosed.map(a=>plan(...a,0)),'plate','Ground floor within the stepped enclosure',4);
    deck(-18,18,porch,front,0,'Park porch paving');
    g.face([[865,187],[966,187],[966,260],[865,260]].map(a=>plan(...a,0)),
      'plate','Children’s outdoor room floor',4);
    g.face([[301,187],[402,187],[402,260],[301,260]].map(a=>plan(...a,0)),
      'plate','West entrance forecourt',4);
    for(const [a,c] of [[[301,260],[402,260]],[[301,260],[301,532]],[[301,532],[425,532]],
      [[495,532],[748,532]],[[816,532],[967,532]],[[967,261],[967,532]],
      [[301,501],[465,501]],[[301,405],[445,405]],[[447,279],[447,323]],
      [[448,354],[464,354]],[[464,354],[464,420]],[[464,452],[464,504]],
      [[496,355],[680,355]],[[496,355],[496,417]],[[540,356],[540,419]],
      [[558,419],[613,419]],[[646,358],[646,418]],[[542,454],[542,532]],
      [[541,454],[568,454]],[[602,454],[635,454]],[[635,454],[635,530]],
      [[818,452],[818,532]],[[872,453],[872,531]],[[907,453],[907,531]],
      [[920,448],[966,448]]])
      wall(a,c,'Multipurpose, staff and service room wall');
    for(const [a,c] of [[[401,187],[401,258]],[[450,188],[450,235]],[[450,260],[450,275]],
      [[865,188],[865,258]],[[865,259],[966,259]]]){
      beam(plan(...a,.15),plan(...c,.15),.11,.15,'secondary','Vestibule and terrace sill',4);
      beam(plan(...a,3.55),plan(...c,3.55),.12,.18,'secondary','Vestibule and terrace glazing head',4);
      for(const t of [0,.5,1]){
        const u=a[0]+(c[0]-a[0])*t,v=a[1]+(c[1]-a[1])*t;
        beam(plan(u,v,0),plan(u,v,3.55),.11,.13,'secondary','Vestibule and terrace jamb',4);
      }
    }
    for(let u=450;u<865;u+=23){
      const end=Math.min(865,u+23);
      const postPosition=(plan(u,187,0)[0]-left)/width;
      if(Math.abs(postPosition-Math.round(postPosition))>1e-5){
        beam(plan(u,187,0),plan(u,187,3.67),.10,.13,'secondary','Park-front glazing jamb',4);
      }
      beam(plan(u,187,.12),plan(end,187,.12),.11,.13,'secondary','Park-front sill',4);
      beam(plan(u,187,3.67),plan(end,187,3.67),.11,.15,'secondary','Park-front glazing head',4);
    }
    // The built lobby photograph locates the staircase on the side of the
    // opening away from the park. The principal flight rises toward the east.
    const stairStart=-6,stairEnd=3,stairY=-.63,stairWidth=1.68,nSteps=25;
    for(let i=0;i<nSteps;i++){
      const t=(i+.5)/nSteps,z=.48+(4.267-.48)*(i+1)/nSteps;
      g.box([stairStart+t*(stairEnd-stairStart),stairY,z-.055],
        [(stairEnd-stairStart)/nSteps,stairWidth,.11],'plate','Main reading-room stair tread',4);
    }
    g.box([-6.89,stairY,.24],[1.78,stairWidth,.48],'plate','Stair turning landing',4);
    for(let j=0;j<3;j++)
      g.box([-6.89,stairY-stairWidth/2-(2.5-j)*.31,.08*(j+1)],[1.78,.31,.16*(j+1)],
        'plate','Entry steps at the foot of the public stair',4);
    for(const y of [stairY-stairWidth/2,stairY+stairWidth/2])
      beam([stairStart,y,.37],[stairEnd,y,4.17],.14,.22,'secondary','Reading-room stair edge',4);
    const foldSeat=y=>roofZ(left,y)-.14-.35;
    const flatSeat=edge-.03-.140;
    const headerSoffit=y=>(y===rear?flatSeat:foldSeat(y))-.54;
    for (let i=0;i<=count;i++) {
      const x = left+i*width;
      for (const y of [front,back,rear]) {
        beam([x,y,0],[x,y,headerSoffit(y)],.36,.4,'support','Glulam support line',1);
      }
      if(x>-9 && x<3){
        beam([x,front,4.02],[x,-5.2,4.02],.3,.5,'primary','Second-floor glulam beam',2);
        beam([x,.3,4.02],[x,rear,4.02],.3,.5,'primary','Second-floor glulam beam',2);
      }else beam([x,front,4.02],[x,rear,4.02],.3,.53,'primary','Second-floor glulam beam',2);
      if(i===count) break;
      for(const y of [front,back,rear]) {
        const soffit=headerSoffit(y),top=soffit+.54;
        if(y!==back){
          beam([x,y,top-.27],[x+width,y,top-.27],.33,.54,'primary','Longitudinal header at roof bearing',2);
        }else{
          // The valley carrier and adjoining flat deck arrive at different
          // levels. Represent their two bearing surfaces on the back header.
          const profile=[[-.165,soffit],[.165,soffit],[.165,flatSeat],[0,flatSeat],[0,top],[-.165,top]];
          const pts=[x,x+width].flatMap(u=>profile.map(([dy,z])=>[u,y+dy,z]));
          const ring=profile.map((_,i)=>i),n=ring.length;
          g.mesh(pts,[ring,ring.map(i=>i+n).reverse(),...ring.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],'primary','Longitudinal header at roof bearing',2,{closed:true});
        }
      }
      const e=x+width, ridge=x+width/2;
      for (const side of [-1,1]) {
        const valley=side===-1?x:e;
        panel([[valley,porch,edge+.34],[ridge,porch,high+.34],[ridge,back,high],[valley,back,edge]],.140,'Folded DLT half-module');
        const mid=(valley+ridge)/2;
        carrier(mid,.18,.28,'secondary','Carrier in the prefabricated half',3);
        for(const y of [porch,back]){
          const offset=.14+.125*Math.hypot(1,(high-edge)/(width/2));
          beam([valley,y,roofZ(valley,y)-offset],[ridge,y,roofZ(ridge,y)-offset],.16,.25,'secondary','Exposed gable end section',3);
        }
      }
      carrier(ridge,.21,.34,'primary','Ridge carrier at joined half-modules',2);
      carrier(x,.21,.35,'primary','Valley carrier line',2);
      if(i===count-1)carrier(e,.21,.35,'primary','Valley carrier line',2);
      deck(x,e,back,rear,edge-.03,'Flat DLT roof adjoining the fold');
      deck(x,e,.3,rear,4.267,'Second-floor DLT deck');
      deck(Math.max(-15,x),Math.min(15,e),front,-5.2,4.267,'Upper reading gallery facing the porch');
      // Each plate terminates at the cutout. Two edges fall between primary grid lines.
      if(x< -9)deck(x,Math.min(e,-9),-5.2,.3,4.267,'Second-floor DLT deck');
      if(e>3)deck(Math.max(x,3),e,-5.2,.3,4.267,'Second-floor DLT deck');
    }
    for(const y of [-5.2,.3])beam([-12,y,4.01],[6,y,4.01],.3,.5,'primary','Header at the open-to-below edge',2);
    for(const x of [-9,3])beam([x,-5.2,4.01],[x,.3,4.01],.3,.5,'primary','Trimmer at side of floor opening',2);
    // The exploded roof shows low strips outside the field of folds.
    for(const [a,b] of [[left-2.6,left],[18,20.6]]){
      deck(a,b,front,rear,edge-.17,'Flat DLT roof at the end of the folded field');
      deck(a,b,-5.2,rear,4.267,'End return of upper reading floor');
      const end=a===left-2.6?a:b;
      for(const y of [front,back,rear])beam([end,y,0],[end,y,edge-.31],.34,.38,'support','Column in flat-roof end return',1);
    }
    // StructureCraft's exterior axon shows two braced planes turning the end corner.
    // The diagonals meet a floor-level node and change direction above it.
    const end=20.6, recessed=-5.2, corner=[end,recessed], level=4.175;
    const frontReturn=[12,recessed], sideReturn=[end,back];
    for(const x of [end,12])beam([x,recessed,0],[x,recessed,edge-.33],.34,.38,'support','Timber chord at end braced frame',1);
    for(const other of [frontReturn,sideReturn]){
      beam([...corner,.17],[...other,level],.12,.16,'brace','Steel diagonal of hybrid braced frame, lower storey',2);
      beam([...other,level],[...corner,edge-.33],.12,.16,'brace','Steel diagonal of hybrid braced frame, upper storey',2);
    }
    for (let i=0;i<7;i++) {
      const x=left+i*width;
      const outerFoot=porch+1.08,innerFoot=porch+1.75;
      g.box([x,(outerFoot+innerFoot)/2,.065],[.52,1.31,.13],'support','Shared porch fork plinth',1);
      for(const y of [outerFoot,innerFoot])g.box([x,y,.195],[.23,.32,.13],'joint','Separate steel base seat at porch fork',2);
      beam([x,outerFoot,.25],[x,porch,edge+.2],.21,.23,'support','Park-side leg at porch fork',2);
      beam([x,innerFoot,.25],[x,front,edge+.16],.21,.23,'support','Rearward leg at porch fork',2);
      if(i===count)beam([x,innerFoot,.25],[20.6,front,edge-.25],.21,.23,'support','End-return leg at porch fork',2);
    }
    for(const x of [-15.13,-14.87]) beam([x,porch,high+.29],[x,porch+1.03,high+.27],.055,.055,'joint','Ridge carrier connection region',3);
    g.zone([-9,-3,1.9],[13,10,3.5],'Public reading and community use');
    g.zone([7,6.2,6.2],[14,6.7,3.25],'Upper-floor collaboration and library rooms');
    g.zone([0,(porch+front)/2,1.8],[30,2,3.5],'Park-side outdoor porch');
  }

};
