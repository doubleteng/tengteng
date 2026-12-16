// Geographical coordinates are rounded to the site or locality, east positive.
// A model compass is recorded separately from site latitude. Unresolved bearings
// deliberately retain a labelled reference north rather than borrowing another case.
const sites=[
 [42.979,-70.950,'America/New_York'],[35.672,139.763,'Asia/Tokyo'],[47.505,9.747,'Europe/Vienna'],
 [39.045,-94.581,'America/Chicago'],[55.756,12.476,'Europe/Copenhagen'],[33.769,-118.194,'America/Los_Angeles'],
 [37.64,127.22,'Asia/Seoul'],[62.237,25.735,'Europe/Helsinki'],[32.748,-97.365,'America/Chicago'],
 [29.737,-95.397,'America/Chicago'],[60.71,28.75,'Europe/Moscow'],[41.308,-72.931,'America/New_York'],
 [48.70,8.14,'Europe/Berlin'],[48.85,-122.60,'America/Los_Angeles'],[33.382,-112.031,'America/Phoenix'],
 [31.79,-107.64,'America/Denver'],[49.30,8.64,'Europe/Berlin'],[40.746,-74.007,'America/New_York'],
 [51.022,-.942,'Europe/London'],[51.493,-.117,'Europe/London'],[-33.228,-60.33,'America/Argentina/Cordoba'],
 [-37.846,144.862,'Australia/Melbourne'],[40.755,-73.956,'America/New_York'],[45.479,9.158,'Europe/Rome'],
 [53.24,6.54,'Europe/Amsterdam'],[39.98,-75.13,'America/New_York'],[37.422,-122.085,'America/Los_Angeles'],
 [40.51,-74.22,'America/New_York'],[34.025,-118.829,'America/Los_Angeles'],[33.779,-84.399,'America/New_York'],
 [32.748,-97.367,'America/Chicago'],[45.50,-122.65,'America/Los_Angeles'],[41.893,-87.632,'America/Chicago'],
 [28.38,-81.57,'America/New_York'],[50.81,8.77,'Europe/Berlin'],[39.99,-83.03,'America/New_York'],
 [.083,32.456,'Africa/Kampala'],[37.43,-122.18,'America/Los_Angeles'],[.46,33.15,'Africa/Kampala']
];
const bearings={
 1:[47,'Ginza map, approximate'],2:[-124,'Plaza bearing, approximate'],3:[0,'Plan north'],4:[0,'West clerestory'],5:[-90,'South elevation'],6:[90,'North hall projection'],8:[0,'West porticoes'],9:[90,'Gallery plan'],
 12:[0,'Plan north'],13:[-90,'South monitors'],14:[0,'Plan north · west shades'],
 15:[90,'North clerestories'],16:[90,'North glazing'],17:[90,'North glazing'],18:[90,'North glazing'],19:[90,'North glazing'],
 21:[0,'Cardinal lanterns'],22:[-72.5,'Roof plan, approximate'],24:[0,'South roof'],25:[0,'South return'],
 27:[0,'South elevation'],29:[0,'West porch, approximate'],30:[-90,'Site plan'],31:[0,'Plan north, approximate'],
 32:[-90,'First-floor north arrow'],33:[90,'Site plan · valley section'],34:[90,'South-facing PV'],35:[90,'Reference north · bearing unverified'],36:[107,'Site plan, approximate'],37:[90,'Reference north · bearing unverified']
};
export function site(id){
 const [lat,lon,zone]=sites[id], [degrees,orientation]=bearings[id]||[0,'Reference north · bearing unverified'];
 return {lat,lon,zone,yaw:degrees*Math.PI/180,orientation};
}
const deg=Math.PI/180;
// Solar coordinates at the local transit, NOAA solar calculator conventions.
// Time on the paths is apparent solar time. Only the civil readout uses the zone.
export function solarDay(date,lon){
 const noon=Date.parse(date+'T12:00:00Z')-lon*240000;
 const t=(noon/86400000+2440587.5-2451545)/36525;
 const l=(280.46646+t*(36000.76983+t*.0003032))*deg;
 const m=(357.52911+t*(35999.05029-.0001537*t))*deg;
 const e=.016708634-t*(.000042037+.0000001267*t);
 const omega=(125.04-1934.136*t)*deg;
 const lambda=l+deg*((1.914602-t*(.004817+.000014*t))*Math.sin(m)+(.019993-.000101*t)*Math.sin(2*m)+.000289*Math.sin(3*m)-.00569-.00478*Math.sin(omega));
 const tilt=(23+(26+(21.448-t*(46.815+t*(.00059-t*.001813)))/60)/60+.00256*Math.cos(omega))*deg;
 const y=Math.tan(tilt/2)**2;
 const eq=4/deg*(y*Math.sin(2*l)-2*e*Math.sin(m)+4*e*y*Math.sin(m)*Math.cos(2*l)-.5*y*y*Math.sin(4*l)-1.25*e*e*Math.sin(2*m));
 return {transit:noon-eq*60000,dec:Math.asin(Math.sin(tilt)*Math.sin(lambda))/deg};
}
