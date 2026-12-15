export const metrics = {
  energy:'Calories (kcal)', protein:'Protein (g)', carbs:'Carbohydrates (g)', fat:'Total fat (g)', fiber:'Fiber (g)',
  sugar:'Total sugar (g)', added:'Added sugar (g)', sat:'Saturated fat (g)', mufa:'MUFA (g)', pufa:'PUFA (g)', sodium:'Sodium (mg)',
  calcium:'Calcium (mg)', iron:'Iron (mg)', potassium:'Potassium (mg)', magnesium:'Magnesium (mg)', c:'Vitamin C (mg)',
  d:'Vitamin D (mcg)', b12:'Vitamin B12 (mcg)', folate:'Folate (mcg DFE)', omega:'Omega-3 (g)'
};
export type Metric = keyof typeof metrics;
export type Nutrients = Partial<Record<Metric, number | null>>;
export const keys = Object.keys(metrics) as Metric[];
export const micro = {calcium:260,iron:3.6,potassium:940,magnesium:84,c:18,d:4,b12:.48,folate:80} as const;
export const groups = ['Nuts','Legumes','Green vegetables','Low-fat dairy','Oatmeal','Eggs','Lean meats/fish','Natural peanut butter','Olive oil','Whole-grain breads/cereals','Whey','Berries'];
export const departments = ['Produce','Meat & seafood','Dairy & eggs','Grains & bakery','Pantry','Frozen','Other'];
export type Food = {
  id:string; name:string; state:string; department:string; source:string; sourceType:string; retrieved:string; estimated:boolean;
  n:Nutrients; substituted:Metric[]; protein:number|null; carb:number|null; processed:boolean|null; group:string|null;
  allergens:string; allergyKnown:boolean;
};
export type Line = {food:Food; grams:number|null; amount:number|null; unit:string; locked:boolean; low:number|null; high:number|null; step:number; optional:boolean; addition?:boolean; alternatives?:Food[]};
export const classes = ['breakfast','lunch','dinner','snack'] as const;
export type Class = typeof classes[number];
export const occasions = [...classes,'pre-workout','post-workout','custom'];
export const names = {'beach-abs':'Beach Abs','abs-diet':'Abs Diet','south-beach':'South Beach'} as const;
export type Profile = keyof typeof names;
export const criteria = ['Energy','Protein','Fiber','Carbohydrate quality','Fat quality','Micronutrients','Sodium / added sugar','Processing'];
export type Meal = {
 id:string; rev:string; parent:string|null; name:string; category:string; occasion:string; scoring:Class|''; profile:Profile;
 servings:number; instructions:string; minutes:number|null; notes:string; url:string; caption:string; exclusions:string; lines:Line[];
 limits?:Partial<Record<Metric,number>>;
 kind:'original'|'revision'|'optimized'; historical?:boolean; photo?:string;
};
export function parameters(profile:Profile, scoring:Class) {
  const snack=scoring==='snack', breakfast=scoring==='breakfast', south=profile==='south-beach', abs=profile==='abs-diet';
  return {
    profile, profileVersion:'1.1', evaluationVersion:'2.1', parameterVersion:'1.1', scoring,
    lower:snack?100:breakfast?450:500, upper:snack?250:breakfast?600:700,
    p:snack?(south?10:abs?15:12):(breakfast?(abs?40:35):(abs?45:40)),
    f:snack?3:breakfast?(south?10:8):(south?12:10),
    u:south?.75:abs?.65:.70, t:snack?(abs?2.5:2):breakfast?(abs?6:5):(abs?7:6),
    a:snack?2.5:5, n:snack?250:breakfast?600:700,
    micronutrients:Object.fromEntries(Object.entries(micro).map(([k,v])=>[k,v*(snack?.5:1)])) as Record<keyof typeof micro,number>,
    power:south?null:snack?2:3,
    weights:south?[20,15,15,20,15,5,5,5]:abs?[20,25,15,10,10,10,5,5]:[20,20,15,15,10,10,5,5]
  };
}
export const clamp=(x:number)=>Math.min(1,Math.max(0,x));
export const floor=(x:number,t:number)=>clamp(x/t);
export const cap=(x:number,t:number)=>x<=t?1:clamp(2-x/t);
export const band=(e:number,l:number,h:number)=>e<l?floor(e,l):cap(e,h);
const known=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const combine=(v:(number|null|undefined)[],fn:(...a:number[])=>number)=>v.every(known)?fn(...v):null;
export const scoreStatus=(s:number)=>s>=95?'Meets target':s>=90?'Requires optimization':'Requires revision';
type Params=ReturnType<typeof parameters>;
export function factors(p:Params,n:Nutrients,protein:number|null,carb:number|null,power:number|null,processed:number|null) {
  return [
    combine([n.energy],e=>band(e,p.lower,p.upper)),
    p.power===null?combine([n.protein,protein],(v,q)=>.8*floor(v,p.p)+.2*q):
      combine([n.protein,protein,power],(v,q,g)=>.7*floor(v,p.p)+.2*q+.1*floor(g,p.power!)),
    combine([n.fiber],v=>floor(v,p.f)),
    combine([carb,n.added],(v,a)=>.8*v+.2*cap(a,p.a)),
    combine(n.fat===0?[0,0,0,n.sat]:[n.fat,n.mufa,n.pufa,n.sat],(f,m,u,s)=>.5*floor(f?clamp((m+u)/f):1,p.u)+.5*cap(s,p.t)),
    combine(Object.keys(micro).map(k=>n[k as Metric]),(...v)=>Object.values(p.micronutrients).reduce((s,t,i)=>s+floor(v[i],t),0)/8),
    combine([n.sodium,n.added],(s,a)=>(cap(s,p.n)+cap(a,p.a))/2),
    processed
  ].map(v=>v===null?null:clamp(v));
}
export function weighted(p:Params,f:(number|null)[]) {
  const rows=criteria.map((name,i)=>({name,weight:p.weights[i],factor:f[i],points:f[i]===null?null:p.weights[i]*f[i]!,deduction:f[i]===null?null:p.weights[i]*(1-f[i]!)}));
  const low=rows.reduce((s,r)=>s+(r.points??0),0), missing=rows.reduce((s,r)=>s+(r.points===null?r.weight:0),0);
  return {rows, interval:[low,low+missing],score:missing?null:low};
}
export function totals(meal:Meal,multiplier=1) {
  const active=meal.lines.filter(l=>l.grams!==0);
  return Object.fromEntries(keys.map(k=>{
    const missing:string[]=[];
    const partial=active.reduce((s,l)=>{
      const v=l.food.n[k];
      if(!known(v)||!known(l.grams)||!l.food.state.trim()||!l.food.source.trim()||!l.food.retrieved) {missing.push(l.food.name);return s;}
      return s+l.grams*v/100/meal.servings*multiplier;
    },0);
    return [k,{value:missing.length?null:partial,partial,missing}];
  })) as Record<Metric,{value:number|null;partial:number;missing:string[]}>;
}
export function invalidFood(food:Food) {
  const n=food.n;
  const exceeds=(parts:(number|null|undefined)[],limit:number|null|undefined)=>known(limit)&&parts.filter(known).reduce((s,x)=>s+x,0)>limit+.5;
  return Object.values(n).some(v=>v!=null&&(!known(v)||v<0)) ||
    exceeds([n.protein,n.carbs,n.fat],100) || exceeds([n.fiber,n.sugar],n.carbs) ||
    exceeds([n.added],n.sugar) || exceeds([n.added,n.fiber],n.carbs) ||
    exceeds([n.mufa,n.pufa,n.sat],n.fat) ||
    [food.carb,food.protein].some(x=>x!=null&&(!known(x)||x<0||x>1));
}
export function evaluate(meal:Meal,multiplier=1) {
  const invalid=!known(meal.servings)||meal.servings<=0||!known(multiplier)||multiplier<=0||
    meal.lines.some(l=>l.grams!=null&&(!known(l.grams)||l.grams<0)||invalidFood(l.food));
  const total=totals(meal,multiplier);
  const n=Object.fromEntries(keys.map(k=>[k,total[k].value])) as Nutrients;
  const active=meal.lines.filter(l=>l.grams!==0);
  const exclusions=meal.exclusions.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
  const excluded=active.filter(({food})=>exclusions.some(x=>food.name.toLowerCase().includes(x)||food.allergens.toLowerCase().split(',').map(s=>s.trim()).includes(x)));
  const limits=Object.entries(meal.limits??{}) as [Metric,number][];
  const violations=limits.filter(([k,limit])=>known(n[k])&&n[k]>limit).map(([k,limit])=>metrics[k]+' exceeds '+limit);
  const blocked=excluded.length>0||violations.length>0;
  const unknown=(exclusions.length>0&&active.some(l=>!l.food.allergyKnown))||limits.some(([k])=>!known(n[k]));
  const estimated=meal.historical||active.some(l=>l.food.estimated||l.food.substituted.length>0);
  const p=meal.scoring&&classes.includes(meal.scoring)&&Object.hasOwn(names,meal.profile)?parameters(meal.profile,meal.scoring):null;
  const ratio=(amount:(f:Food)=>number|null, fraction:(f:Food)=>number|null,zero:number)=>{
    let a=0,b=0;
    for(const {food,grams} of active){
      const v=amount(food),q=fraction(food);
      if(!known(v)||!known(grams)||(v>0&&!known(q)))return null;
      b+=v*grams; a+=v*grams*(q??0);
    }
    return b?clamp(a/b):zero;
  };
  const available=(f:Food)=>combine([f.n.carbs,f.n.fiber],(c,b)=>Math.max(0,c-b));
  const amounts=new Map<string,number>();
  let groupKnown=true;
  for(const {food,grams} of active){
    if(food.group===null||!known(grams)) groupKnown=false;
    if(food.group&&known(grams)) amounts.set(food.group,(amounts.get(food.group)??0)+grams/meal.servings*multiplier);
  }
  const power=groupKnown?[...amounts].filter(([g,m])=>m>=(g==='Whey'?10:g==='Olive oil'||g==='Natural peanut butter'?5:20)).length:null;
  const result=p?weighted(p,invalid||!active.length?criteria.map(()=>null):factors(p,n,
    n.protein==null?null:ratio(f=>f.n.protein??null,f=>f.protein,0),
    n.carbs==null||n.fiber==null?null:ratio(available,f=>f.carb,1),power,
    n.energy==null?null:ratio(f=>f.n.energy??null,f=>f.processed===null?null:Number(!f.processed),1))):null;
  const status=invalid?'INVALID_INPUT':blocked?'EXCLUDED':unknown||result?.score==null?'INCOMPLETE':scoreStatus(result.score);
  return {total, n, p, result, status, estimated, excluded:excluded.map(l=>l.food.name), violations, unknown};
}
