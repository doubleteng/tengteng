window.ATLAS[13] = {
  "name": "Huy Hoang Lock Factory",
  "architect": "Baumschlager Eberle Architekten",
  "location": "Quang Minh, Vietnam",
  "material": "Precast concrete",
  "summary": "The operating building at the front of a three-factory campus pairs an open concrete support field with a perimeter of angled concrete fins. Reception, exhibitions, staff dining and training share the interior. A recessed top floor opens onto terraces.",
  "scaleNote": "The dimensioned ground plan gives six 9.36 m bays by five 5.92 m bays. Section B-B shows floor levels at +3.60, +7.20 and +10.80 m and the pavilion roof at +14.50 m. Only the front operations building is represented.",
  "sourceNotes": [
    "1st-floor-26.jpg labels the cafeteria, product display and reception. 4th-floor-29.jpg locates the smaller upper office and meeting rooms.",
    "The architect describes a core-and-shell strategy and variations in concrete fin orientation and density. The sources establish the fins’ solar role. They do not specify the fabrication method of every frame member."
  ],
  "references": [
    {
      "title": "Architect’s project description and drawings",
      "url": "https://www.archdaily.com/1025799/huy-hoang-lock-factory-baumschlager-eberle-architekten"
    },
    {
      "title": "DECONVIN · project record",
      "url": "https://deconvin.com/en/project-detail/huy-hoang-lock-factory"
    },
    {
      "title": "ID3 course drawings and readings",
      "url": "https://drive.google.com/drive/folders/1ojEALWIkzbV3sA7H87GGgllxsC-PZ1ZJ"
    }
  ],
  "chapters": [
    {
      "title": "Staff and visitors share a front building",
      "body": "At ground level a large cafeteria occupies one side and reception and product display occupy the other. Service rooms line the back edge. Upper plans show offices, meeting and training spaces that overlook the same perimeter.",
      "look": "Compare how many regular bays the cafeteria and the central reception occupy.",
      "source": "1st-floor-26.jpg · 2nd-floor-27.jpg · 3rd-floor-28.jpg"
    },
    {
      "title": "Structure behind the shade",
      "body": "The section shows slabs on internal supports, a central core and a separate depth of concrete solar fins at the envelope. Their angles and spacing respond to sun exposure. Concealed ties and fabrication details remain unresolved.",
      "look": "At the front edge compare a floor column with a fin outside the glazing. Which receives the next slab?",
      "source": "huy-hoang-factory-section-4-jpg-7.jpg · facade-30.jpg · architect’s description"
    },
    {
      "title": "One floor bay, several fins",
      "body": "The interior module is the interval between column axes. Several narrower fins can occupy its frontage. A visitor can therefore read the density of shade without assuming that every vertical element marks a column line.",
      "look": "Count the fins across one column interval, then compare a side elevation.",
      "source": "huy-hoang-factory-floor-plan-1st-floor-1.jpg · huy-hoang-factory-section-1-4.jpg"
    },
    {
      "title": "The grid crosses program boundaries",
      "body": "Regular supports pass through large floor areas, while stair, lift and service walls give fixed points within them. On the upper floor the support field contracts to a smaller rectangle and leaves an accessible perimeter.",
      "look": "Stack the ground and fourth-floor footprints and identify which support lines continue into the pavilion.",
      "source": "1st-floor-26.jpg · 3rd-floor-28.jpg · 4th-floor-29.jpg"
    },
    {
      "title": "A screened block and a recessed crown",
      "body": "Changing the angle of the fins opens oblique views without changing the basic office span. The terrace and small upper pavilion introduce a second, larger change to the silhouette.",
      "look": "Compare the plan depth of a screen fin with the setback to the top floor.",
      "source": "facade-30.jpg · 4th-floor-29.jpg · huy-hoang-factory-section-4-jpg-7.jpg"
    },
    {
      "title": "Build an orientation study",
      "body": "Make a slotted perimeter strip and insert identical fin blades at several angles. Add it to a separate frame model. Test views from a work position and the street. The course record does not resolve whether the photographed fin interfaces use particular anchors.",
      "look": "At the fin-to-edge callout mark the known contact and the fixing that still needs documentation.",
      "source": "facade-30.jpg · huy-hoang-factory-section-4-jpg-7.jpg"
    }
  ],
  "focus": {
    "bay": [
      23.4,
      2.96,
      5.45,
      6.9
    ],
    "joint": [
      23.4,
      -0.12,
      7.2,
      1.6
    ]
  },
  "callouts": [
    {
      "at": [
        12,
        10,
        2.2
      ],
      "title": "Staff cafeteria",
      "body": "The cafeteria occupies the western part of the ground floor.",
      "chapter": 0
    },
    {
      "at": [
        28.08,
        0,
        7.2
      ],
      "title": "Perimeter column",
      "body": "A floor support lies on the primary grid behind the screen.",
      "chapter": 1
    },
    {
      "at": [
        23.4,
        2.96,
        7.2
      ],
      "title": "Office-floor bay",
      "body": "Axis spacing is 9.36 by 5.92 m.",
      "chapter": 2
    },
    {
      "at": [
        39.7,
        14.8,
        7.2
      ],
      "title": "Core beside reception",
      "body": "Central circulation collects the partial mezzanine.",
      "chapter": 3
    },
    {
      "at": [
        37.44,
        13,
        14.5
      ],
      "title": "Recessed top floor",
      "body": "The upper pavilion occupies two longitudinal bays.",
      "chapter": 4
    },
    {
      "at": [
        23.4,
        -0.15,
        7.2
      ],
      "title": "Screen and slab edge",
      "body": "Slim fins outside the façade shade the larger support grid.",
      "chapter": 5
    }
  ],
  build(g) {
    const bx=9.36,by=5.92, floor=[0,3.6,7.2,10.8,14.5];
    const X=6*bx,Y=5*by;
    function occupied(i,t,j){
      if(j===0||j===2)return true;
      if(j===1)return t===4 || i===2 || (t===2 && i>=3&&i<5);
      if(j===3)return i>=1;
      return i>=3&&i<5&&t>=1&&t<4;
    }
    for(let j=0;j<floor.length;j++){
      for(let i=0;i<6;i++)for(let t=0;t<5;t++){
        if(!occupied(i,t,j))continue;
        const x=(i+.5)*bx,y=(t+.5)*by;
        if(j>0 && j<4 && i===4 && t===2){
          const a=i*bx,b=(i+1)*bx,c=t*by,d=(t+1)*by;
          const l=a+.12,r=a+6.14,f=c+.12,k=d-.12;
          for(const [x0,x1,y0,y1] of [[a,l,c,d],[r,b,c,d],[l,r,c,f],[l,r,k,d]])
            g.box([(x0+x1)/2,(y0+y1)/2,floor[j]],[x1-x0,y1-y0,.24],'plate','Floor bay beside lift and stair opening',4);
        } else g.box([x,y,floor[j]],[bx,by,.24],'plate','Floor bay at operating building',j?4:1);
        if(i===4 && t===2)continue;
        if(j===0 && t<4){
          const clearHeight=occupied(i,t,1)?3.18:6.78;
          g.zone([x,y,.15+clearHeight/2],[bx-.12,by-.12,clearHeight],i<3?'Staff cafeteria':'Reception and product display');
        }
        if(j===1)g.zone([x,y,5.35],[bx-.12,by-.12,3.12],t===4?'Rear service band':'Meeting and training mezzanine');
        if(j===2&&i>=1)g.zone([x,y,8.99],[bx-.12,by-.12,3.18],'Third-floor offices');
        if(j===4)g.zone([x,y,12.60],[bx-.12,by-.12,3.18],'Top-floor meeting and office pavilion');
      }
    }
    for(let i=0;i<=6;i++)for(let t=0;t<=5;t++){
      const highest=i===0?2:3;
      for(let j=0;j<highest;j++)g.beam([i*bx,t*by,floor[j]],[i*bx,t*by,floor[j+1]],.43,.43,'support','Operating-building column',2);
      if(i>=3&&i<=5&&t>=1&&t<=4)g.beam([i*bx,t*by,10.8],[i*bx,t*by,14.5],.33,.34,'support','Recessed upper pavilion',2);
    }
    // The pavilion continues beyond the middle three full grid strips.
    g.box([4*bx,by*.805,14.5],[2*bx,.39*by,.24],'plate','Front projection of meeting pavilion roof',4);
    for(const [a,b,c,d] of [[2.5*bx,3.20*bx,4.38*by,5*by],[5.58*bx,6*bx,4*by,5*by]]){
      for(const x of [a,b])g.box([x,(c+d)/2,12.20],[.20,d-c,2.8],'core','Roof-access stair side wall',2);
      g.box([(a+b)/2,(c+d)/2,13.64],[b-a,d-c,.16],'plate','Roof-access stair headhouse',4);
    }
    // Second-floor drawing: the lift opens to the west. Three short runs
    // wrap the south, east and north faces. The roof covers the upper floor.
    const cx=40.52,cy=14.80;
    for(let j=1;j<=3;j++)g.box([38.43,cy,floor[j]],[1.80,by-.24,.20],'plate','Common landing to the west-opening lift and returning stair',4);
    for(let j=0;j<3;j++){
      const z=floor[j],h=floor[j+1]-z;
      const runs=[
        [[cx-1.20,cy-2.16],[cx+1.20,cy-2.16],0,1/3],
        [[cx+2.16,cy-1.23],[cx+2.16,cy+1.23],1/3,2/3],
        [[cx+1.20,cy+2.16],[cx-1.20,cy+2.16],2/3,1]
      ];
      for(const [a,b,start,end] of runs)g.beam([...a,z+h*start],[...b,z+h*end],1.36,.15,'secondary','Stair flight around lift',3);
      for(const [y,n] of [[cy-2.16,1/3],[cy+2.16,2/3]])g.box([cx+1.88,y,z+h*n],[1.36,1.86,.15],'secondary','Quarter-turn landing',3);
    }
    for(const y of [cy-1.25,cy+1.25])g.box([cx,y,5.50],[2.94,.21,11.0],'core','Lift enclosure beside reception',1);
    g.box([cx+1.38,cy,5.50],[.19,2.29,11.0],'core','Lift enclosure return',1);
    for(const y of [cy-1.00,cy+1.00])g.box([cx-1.38,y,5.50],[.19,.29,11.0],'core','Lift opening jamb',1);
    // The fourth-floor plan places the lift and adjoining rooms under
    // the pavilion. Complete the enclosing shaft up to the overrun.
    for(const y of [cy-1.25,cy+1.25])
      g.box([cx,y,12.75],[2.94,.21,3.50],'core','Pavilion lift shaft side wall',2);
    g.box([cx+1.38,cy,12.75],[.19,2.29,3.50],'core','Pavilion lift shaft back wall',2);
    for(const y of [cy-1.00,cy+1.00])
      g.box([cx-1.38,y,12.75],[.19,.29,3.50],'core','Pavilion lift entrance jamb',2);
    const px0=3*bx,px1=5*bx,lowY=.61*by,highY=4*by;
    for(const [y,spans] of [[12.35,[[px0,31.3],[32.3,39.1],[40.6,px1]]],[18.07,[[px0,34.7],[36.0,px1]]]]){
      for(const [a,b] of spans)g.box([(a+b)/2,y,12.63],[b-a,.15,3.42],'secondary','Pavilion room partition and doorway',4);
    }
    for(const x of [31.30,34.04])g.box([x,15.21,12.63],[.14,5.72,3.42],'secondary','Paired washrooms beside the pavilion lift',4);
    g.box([32.67,15.21,12.63],[2.75,.14,3.42],'secondary','Partition between pavilion washrooms',4);
    for(const [a,b] of [[[px0,lowY],[px1,lowY]],[[px1,lowY],[px1,highY]],[[px1,highY],[px0,highY]],[[px0,highY],[px0,lowY]]])
      g.beam([...a,14.29],[...b,14.29],.17,.20,'secondary','Pavilion enclosure head rail',4);
    // The two orthogonal sections both dimension the shade projecting
    // 3.10 m past the pavilion. Keep the four thin strips outside its roof.
    const shade=3.10;
    for(const [xa,xb,ya,yb] of [
      [px0-shade,px1+shade,lowY-shade,lowY],[px0-shade,px1+shade,highY,highY+shade],
      [px0-shade,px0,lowY,highY],[px1,px1+shade,lowY,highY]
    ])g.box([(xa+xb)/2,(ya+yb)/2,14.48],[xb-xa,yb-ya,.14],'secondary','Projecting pavilion roof sunshade',4);
    for(const [a,b] of [
      [[px0,lowY],[39.15,lowY]],[[40.85,lowY],[px1,lowY]],[[px0,highY],[px1,highY]],
      [[px0,lowY],[px0,highY]],[[px1,lowY],[px1,highY]]
    ]){
      g.beam([...a,10.96],[...b,10.96],.16,.18,'secondary','Pavilion curtain-wall sill',4);
      const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2.2);
      for(let k=1;k<count;k++){
        const x=a[0]+(b[0]-a[0])*k/count,y=a[1]+(b[1]-a[1])*k/count;
        g.beam([x,y,10.96],[x,y,14.29],.06,.10,'secondary','Pavilion glazing mullion',4);
      }
    }
    // Longitudinal section B–B locates the roof slab and lift overrun.
    g.box([cx,cy,14.95],[3.10,2.67,.90],'core','Lift overrun above pavilion roof (+15.40 m)',2);
    for(const y of [.10,Y-.10]){
      g.beam([.12,y,7.72],[bx-.12,y,7.72],.12,1.04,'secondary','Guard at low stepped terrace',3);
      g.beam([bx+.12,y,11.32],[X-.12,y,11.32],.12,1.04,'secondary','Guard at office roof terrace',3);
    }
    g.beam([.08,0,7.72],[.08,Y,7.72],.12,1.04,'secondary','Guard at low terrace return',3);
    g.beam([X-.08,0,11.32],[X-.08,Y,11.32],.12,1.04,'secondary','Guard at high terrace return',3);
    for(let k=0;k<=6;k++)for(let t=0;t<=5;t++)
      g.box([bx*k,by*t,-.31],[.57,.57,.62],'support','Subgrade support at documented frame axis',2);
    function fin(x,y,dx,dy,top){
      const len=Math.hypot(dx,dy),nx=.11*dy/len,ny=-.11*dx/len;
      const base=[[x-nx,y-ny],[x+nx,y+ny],[x+dx+nx,y+dy+ny],[x+dx-nx,y+dy-ny]];
      const vertices=[0,top].flatMap(z=>base.map(p=>[...p,z]));
      g.mesh(vertices,[[3,2,1,0],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],'secondary','Inclined concrete solar fin',4,{closed:true});
      // The section locates the inner tip at the floor edge but does not
      // identify the hidden hardware. Show just the connection envelope.
      const edgeX=Math.max(0,Math.min(X,x)),edgeY=Math.max(0,Math.min(Y,y));
      for(const z of [0,7.2,10.8].filter(z=>z<=top)){
        if(z===10.8&&x<bx)continue;
        g.box([(x+edgeX)/2,(y+edgeY)/2,z],[Math.abs(x-edgeX)+.12,Math.abs(y-edgeY)+.12,.14],'joint','Fin-to-edge interface, anchor unspecified',3);
      }
    }
    for(let k=0;k<36;k++){
      const x=k*X/36,top=x<bx?7.2:10.8;
      if(x>4*bx&&x<5*bx)continue;
      fin(x,-.25,1.0,-1.12,top);
    }
    for(let t=0;t<20;t++){
      const y=t*Y/20;
      fin(-.23,y,-1.05,.77,7.2);fin(X+.23,y,1.15,.49,10.8);
    }
    // A second inner screen along the low terrace rises only above its roof.
    for(let t=0;t<17;t++){const y=t*Y/17;g.face([[bx,y,7.2],[bx-.95,y+.72,7.2],[bx-.95,y+.72,10.8],[bx,y,10.8]],'secondary','Screen on set-back office edge',4);}

  }
};
