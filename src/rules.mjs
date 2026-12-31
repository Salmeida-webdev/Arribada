const DAY=86400000;
const isDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const dayDate=(s,n)=>new Date(Date.parse(s)+n*DAY).toISOString().slice(0,10);
export function availableRooms(stay,start,end){
 if(!stay||!isDate(start)||!isDate(end))return 0;
 let a=Date.parse(start),b=Date.parse(end);if(b<=a||b-a>60*DAY)return 0;
 let code=Number(stay.id.slice(1))||1,available=4;
 for(let day=Math.floor(a/DAY);day<Math.floor(b/DAY);day++){if((day+code)%11===0)available=Math.min(available,3);if((day+code)%17===0)available=Math.min(available,2)}
 return available;
}
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
export function validatePlan(plan,items,{today=new Date().toISOString().slice(0,10)}={}){
 const errors=[],lines=[],by=new Map(items.map(x=>[x.id,x])); let total=0;
 if(!object(plan))return {errors:['plan'],total,lines,days:0,normalized:null};
 const {start,end,adults,children,rooms=1}=plan;
 const days=isDate(start)&&isDate(end)?Math.round((Date.parse(end)-Date.parse(start))/DAY):0;
 if(days<1||days>60||start<today)errors.push('dates');
 if(!int(adults,1,20)||!int(children,0,20)||adults+children>24)errors.push('people');
 const people=Number(adults)+Number(children);
 const ds=Array.isArray(plan.destinations)?plan.destinations:[];
 if(!ds.length||ds.length>18||new Set(ds).size!==ds.length||ds.some(id=>by.get(id)?.kind!=='dest'))errors.push('destinations');
 if(!int(rooms,1,4))errors.push('capacity');
 const safeDays=Math.max(0,Math.min(60,days));
 const daily=Array.isArray(plan.daily)&&plan.daily.length?plan.daily:Array.from({length:safeDays},(_,i)=>({dest:ds[Math.min(ds.length-1,Math.floor(i*ds.length/Math.max(1,safeDays)))]||'',stay:plan.stay&&by.get(plan.stay)?.dest===ds[Math.min(ds.length-1,Math.floor(i*ds.length/Math.max(1,safeDays)))]?plan.stay:'',rooms}));
 if(daily.length!==safeDays||daily.some(d=>!object(d)||!ds.includes(d.dest)||!int(d.rooms,1,4)))errors.push('schedule');
 if(plan.stay&&(!by.has(plan.stay)||!ds.includes(by.get(plan.stay)?.dest)))errors.push('relationship');if(plan.stay&&by.get(plan.stay)?.capacity*rooms<people)errors.push('capacity');
 const cleanDaily=[];
 for(let i=0;i<safeDays;i++){let v=daily[i];if(!object(v))continue;let h=v.stay?by.get(v.stay):null;
 if(v.stay&&(h?.kind!=='stay'||h.dest!==v.dest))errors.push('relationship');
 else if(h){if(h.capacity*v.rooms<people)errors.push('capacity');else if(!isDate(start)||v.rooms>availableRooms(h,dayDate(start,i),dayDate(start,i+1)))errors.push('availability');else {let amount=h.price*v.rooms;total+=amount;lines.push({id:h.id,day:i+1,amount})}}
 cleanDaily.push({dest:v.dest,stay:v.stay||'',rooms:v.rooms});
 }
 const slots=new Set(),activityIds=new Set(),activities=[];
 if(!Array.isArray(plan.activities)||plan.activities.length>60)errors.push('activities');
 else for(let a of plan.activities){if(!object(a)){errors.push('activity');continue}
 let x=by.get(a.id),day=a.day,hour=a.hour;
 if(x?.kind!=='act'||!int(day,1,safeDays)||!int(hour,8,21)||hour+x.duration>22||people<x.min||people>x.max){errors.push('activity');continue}
 if(daily[day-1]?.dest!==x.dest)errors.push('relationship');
 const id=day+':'+a.id;if(activityIds.has(id))errors.push('overlap');activityIds.add(id);
 for(let h=hour;h<hour+x.duration;h++){let key=day+':'+h;if(slots.has(key))errors.push('overlap');slots.add(key)}
 let amount=x.price*(x.unit==='person'?people:1);total+=amount;lines.push({id:x.id,day,amount});activities.push({id:a.id,day,hour});
 }
 const profile=['Natureza','Cultura','Família','Romance','Gastronomia','Bem-estar','Aventura'].includes(plan.profile)?plan.profile:'Natureza';
 return {errors:[...new Set(errors)],total,lines,days,normalized:{start,end,adults,children,profile,destinations:ds,stay:plan.stay||'',rooms,daily:cleanDaily,activities}};
}
