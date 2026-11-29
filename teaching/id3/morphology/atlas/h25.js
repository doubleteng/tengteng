window.ATLAS[25].hierarchy={
  scope:"Warehouse roof · one oblique daylight truss",
  note:"The photograph exposes diagonal webs on the monitor lines. This path follows a roof strip to the high-edge truss. The opposite edge has another bearing.",
  source:"Ground Floor Plan · Section 1 · Onnis Luque warehouse interior and street elevation",
  path:[
    {rank:"T",label:"Sloping roof sheet",why:"The sheet receives the roof load and spans between the light steel rails.",matches:p=>p.name==="Sloping roof sheet · bay 0"},
    {rank:"S",label:"Roof rails and sloping supports",why:"The rails collect the sheet load. At each crossing a sloping member takes the rail reaction to the monitor trusses.",matches:p=>["Roof sheet rail · bay 0","Sloping roof support · bay 0"].includes(p.name)},
    {rank:"PH",label:"Triangulated monitor truss",why:"Chords and diagonal webs carry the load toward the perimeter supports.",matches:p=>p.name.startsWith("Daylight truss")&&p.name.endsWith("line 12")},
    {rank:"PV",label:"Perimeter steel posts",why:"The truss at the high edge lands on two perimeter posts.",matches:p=>p.name==="Perimeter steel post"&&Math.abs(p.center[1]+.54*(p.center[0]-(10+(p.center[1]+52)*.54))/(1+.54*.54)-12)<.1}
  ]
};
