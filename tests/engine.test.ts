import {expect,test} from 'vitest';
import {band,cap,evaluate,factors,floor,parameters,scoreStatus,weighted,type Meal,type Profile} from '../src/domain/engine';
import {optimize} from '../src/domain/optimize';
import {blankMeal,blankLine,daily,groceries,initial,type Entry} from '../src/workspace';

const asProfiles = [
 ['south-beach',82.1], ['abs-diet',83.662210], ['beach-abs',84.102381]
] as const;
for(const [profile,expected] of asProfiles){
 test(profile+' worked cases A, B and C',()=>{
  const p=parameters(profile,'lunch');
  const base={energy:600,protein:p.p,fiber:p.f,added:0,fat:20,mufa:20*p.u,pufa:0,sat:p.t,sodium:500,...p.micronutrients};
  expect(weighted(p,factors(p,base,1,1,3,1)).score).toBe(100);
  const n={...base,...Object.fromEntries(Object.entries(p.micronutrients).map(([k,v])=>[k,.75*v])),protein:32,fiber:8,mufa:12,sat:8,sodium:1050};
  expect(weighted(p,factors(p,n,.9,.8,2,.9)).score).toBeCloseTo(expected,6);
  expect(weighted(p,factors(p,{...base,sodium:null},1,1,3,1))).toMatchObject({score:null,interval:[95,100]});
 });
}
test('shared energy, sodium, fiber and unrounded acceptance',()=>{
 expect(band(400,500,700)).toBeCloseTo(.8);
 expect(band(840,500,700)).toBeCloseTo(.8);
 expect(band(1400,500,700)).toBe(0);
 expect(cap(900,600)).toBe(.5);
 expect(floor(12,8)).toBe(1);
 expect(scoreStatus(95)).toBe('Meets target');
 expect(scoreStatus(94.999)).toBe('Requires optimization');
});
function snack(profile:Profile='beach-abs', grams=100):Meal{
 const p=parameters(profile,'snack');
 const food=(name:string,group:string)=>{
  const l=blankLine();
  return {...l,grams:grams/2,amount:grams/2,food:{...l.food,id:name,name,state:'Ready to eat',source:'Synthetic fixture',retrieved:'2026-12-13',protein:1,carb:1,processed:false,group,allergyKnown:true,
   n:{...p.micronutrients,energy:150,protein:p.p,fiber:p.f,added:0,fat:8,mufa:5.6,pufa:0,sat:2,sodium:250,carbs:8}}};
 };
 return {...blankMeal(profile),id:'synthetic',name:'Synthetic snack',occasion:'snack',scoring:'snack' as const,lines:[food('oats','Oatmeal'),food('berries','Berries')]};
}
test('CL-02–06 and CL-11–12: class parameters, missing sodium, energy feasibility and mapping',()=>{
 const m=snack();
 expect(evaluate(m).result?.score).toBe(100);
 const breakfast=evaluate({...m,scoring:'breakfast'});
 expect(breakfast.result?.rows[0].deduction).toBeCloseTo(13.333333,6);
 expect(breakfast.result!.score).toBeLessThan(95);
 const bad=snack();delete bad.lines[0].food.n.sodium;
 expect(evaluate(bad)).toMatchObject({status:'INCOMPLETE',result:{score:null,interval:[95,100]}});
 expect(optimize(bad).status).toBe('INCOMPLETE');
 const high=snack();high.lines.forEach(l=>l.food.n.energy=260);
 expect(evaluate(high).result!.score).toBeGreaterThan(95);
 expect(optimize(high).status).toBe('NO_FEASIBLE_TARGET');
 expect(evaluate({...m,occasion:'custom',scoring:''}).status).toBe('INCOMPLETE');
 expect(evaluate({...m,scoring:'lunch'}).p?.scoring).toBe('lunch');
 expect(evaluate(m).p?.scoring).toBe('snack');
 expect(optimize(m).best?.meal.scoring).toBe('snack');
});
test('yield calculations preserve known partials and exact scaling',()=>{
 const m=snack();
 m.servings=2;
 m.lines[0].grams=200;m.lines[0].food.n.energy=100;m.lines[0].food.n.protein=10;
 m.lines[1].grams=100;m.lines[1].food.n.energy=200;m.lines[1].food.n.protein=20;
 expect(evaluate(m).n).toMatchObject({energy:200,protein:20});
 delete m.lines[1].food.n.protein;
 expect(evaluate(m).total.protein).toMatchObject({value:null,partial:10});
 const original=snack(), scaled=snack('beach-abs',200);scaled.servings=2;
 expect(evaluate(original).result?.score).toBe(evaluate(scaled).result?.score);
});
test('optimization accepts zero edits, respects exclusions, and improves a bounded meal',()=>{
 const m=snack();
 expect(optimize(m)).toMatchObject({status:'TARGET_MET',best:{changes:0}});
 expect(optimize({...m,exclusions:'oats'}).best).toBeNull();
 m.lines[0].food.allergyKnown=false;
 expect(optimize({...m,exclusions:'peanuts'}).status).toBe('INCOMPLETE');
 const small=snack('beach-abs',60);
 small.lines[0]={...small.lines[0],locked:false,low:30,high:90,step:5};
 expect(optimize(small)).toMatchObject({status:'TARGET_MET',best:{changes:1}});
});
test('CL-07–10: six and seven entries, serving-scaled grocery aggregation, and missing daily nutrient',()=>{
 const m=snack();const d='2026-12-15';
 const entry=(i:number,servings:number):Entry=>({id:String(i),meal:m.id,rev:'r1',servings,occasion:'snack',scoring:'snack',time:'',custom:''});
 const state={...initial,meals:[m],plans:{[d]:Array.from({length:6},(_,i)=>entry(i,2))}};
 expect(daily(state,d).energy.partial).toBe(1800);
 state.plans[d].push(entry(7,2/3));
 expect(daily(state,d).energy.partial).toBe(1900);
 m.lines[0].grams=40;
 state.plans[d]=[entry(1,1),entry(2,1.5)];
 expect(groceries(state,d,d).find(i=>i.name==='oats')?.amount).toBe(100);
 delete m.lines[1].food.n.sodium;
 expect(daily(state,d).sodium.missing).toHaveLength(2);
});
test('reject impossible nutrient fractions',()=>{
 const m=snack();m.lines[0].food.n.mufa=500;
 expect(evaluate(m).status).toBe('INVALID_INPUT');
});
test('optional missing nutrients are preserved',()=>{
 expect(evaluate(snack()).total.omega.value).toBeNull();
});
