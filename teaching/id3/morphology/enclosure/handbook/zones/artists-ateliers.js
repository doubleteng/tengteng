const zone=(id,depth,width,source)=>({
 singleSource:true,label:id+' · glazed corner and metal wall',origin:[0,0,depth],along:[1,0],outward:[0,1],
 extent:[0,width,0,8.4],skin:[-.4,.022],focus:[6.1,2.05],detail:[2.05,1.65],
 source:'https://drive.google.com/open?id='+source,
 captions:{
  3:'Follow the 5 mm joint between the sheets. The two rows of rivets share a rail behind the gap.',
  4:'The aluminium skins bond to the core. Two courses of rock wool sit behind the ventilated cavity.',
  5:'Follow the steel rivets to the rail and then to the floor. The bracket and anchor geometry is illustrative.'
 }
});
const variants={a1:zone('A1',12.2,30.6,'1jEkTkt2CiSXGwWsdqXt4rm_BGH7TsRdO'),d4:zone('D4',11.62,26.6,'1BMIpzzlLbU0leoikBJgjstDceov9yqu9')};
export default {...variants.a1,variants};
