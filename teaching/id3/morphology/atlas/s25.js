(() => {
  // Include a complete clipped tooth, the two monitor lines and their end posts.
  const inBays=(p,start,count)=>{
    const end=start+count*12;
    const m=p.name.match(/ · (line|bay) (-?\d+)$/);
    if(m)return Number(m[2])>=start&&Number(m[2])<(m[1]==='line'?end+1:end);
    if(p.role!=='support')return false;
    const [y,x]=p.center, station=x+.54*(y-(10+(x+52)*.54))/(1+.54*.54);
    return station>=start-.1&&station<=end+.1;
  };
  window.ATLAS[25].sequence={unit:"diagram",stages:[
    {body:"Two diagonal-web daylight trusses support one sloping roof strip. Follow both bearings. The trusses run perpendicular to the oblique street.",select:p=>inBays(p,0,1)},
    {body:"Repeat three intervals along the oblique street. The back-bearing positions change as the monitor lines meet the straight plot boundary.",select:p=>inBays(p,-12,3)},
    {body:"The open warehouse occupies the wide end. The upper office level is a partial floor whose outer edge follows the office–warehouse division.",select:p=>p.name==="Partial office mezzanine"||p.name==="Guard at open office mezzanine"||p.name==="Rotated office roof plane"||p.name.startsWith("Sloping roof sheet")},
    {body:"Count six opaque warehouse teeth and two glazed office teeth along the same façade. The remaining roof plates change direction at the side-street entrance."}
  ]};
})();
