import {evaluate, type Meal, type Line} from './engine';
type Candidate={meal:Meal; evaluation:ReturnType<typeof evaluate>; changes:number; distance:number; key:string};
const LIMIT=10000;
export function optimize(meal:Meal) {
  const before=evaluate(meal);
  let count=0, exhaustive=true, best:Candidate|null=null, pass:Candidate|null=null;
  const finish=(status:string)=>({before,best:pass??best,count,exhaustive,status});
  if(before.status==='INVALID_INPUT')return finish('INVALID_INPUT');
  if(!before.p||before.result?.score==null||before.unknown)return finish('INCOMPLETE');
  const bounds=before.p;
  const base=meal.lines.reduce((s,l)=>s+(l.grams??0),0);
  const sorted=meal.lines.map((line,i)=>({line,i})).sort((a,b)=>a.line.food.id.localeCompare(b.line.food.id)||a.i-b.i);
  if(sorted.some(({line:l})=>!l.locked&&(l.low==null||l.high==null||!Number.isFinite(l.low)||!Number.isFinite(l.high)||l.low<0||l.high<l.low||!Number.isFinite(l.step)||l.step<=0||(l.high-l.low)/l.step>LIMIT)))return finish('INVALID_INPUT');
  const options=sorted.map(({line:l})=>{
    if(l.locked)return [];
    const masses=new Set<number>();
    for(let i=0;i<=Math.floor((l.high!-l.low!)/l.step+1e-9);i++){
      const g=Number((l.low!+i*l.step).toFixed(8));
      if(g>0&&g!==l.grams)masses.add(g);
    }
    if(l.optional&&!l.addition&&l.grams)masses.add(0);
    const changes:{line:Line;edits:number;delta:number}[]=[...masses].map(grams=>({line:{...l,grams,amount:grams,unit:'g'},edits:1,delta:Math.abs(grams-(l.grams??0))}));
    if((l.grams??0)>0)for(const food of l.alternatives??[]) if(food.id!==l.food.id) changes.push({line:{...l,food,alternatives:[]},edits:2,delta:2*(l.grams??0)});
    return changes.sort((a,b)=>keyOf(a.line).localeCompare(keyOf(b.line)));
  });
  function keyOf(l:Line){return l.food.id+':'+String(l.grams);}
  const seen=new Set<string>();
  function consider(lines:Line[],changes:number,delta:number){
    const key=lines.filter(l=>l.grams!==0).map(keyOf).sort().join('|');
    if(seen.has(key))return;
    if(count===LIMIT){exhaustive=false;return;}
    seen.add(key);count++;
    const m={...meal,lines};
    const evaluation=evaluate(m);
    const score=evaluation.result?.score;
    const energy=evaluation.n.energy;
    if(score==null||evaluation.status==='EXCLUDED'||evaluation.status==='INCOMPLETE'||evaluation.status==='INVALID_INPUT'||energy==null||energy<bounds.lower||energy>bounds.upper)return;
    const distance=delta/Math.max(1,base);
    const c={meal:m,evaluation,changes,distance,key};
    const prior=(o:Candidate)=>o.evaluation.result!.score!;
    if(!best||score>prior(best)||score===prior(best)&&(changes<best.changes||changes===best.changes&&(distance<best.distance||distance===best.distance&&key<best.key)))best=c;
    if(score>=95&&(!pass||changes<pass.changes||changes===pass.changes&&(distance<pass.distance||distance===pass.distance&&(score>prior(pass)||score===prior(pass)&&key<pass.key))))pass=c;
  }
  const lines=meal.lines.slice();
  function visit(index:number,remaining:number,changes:number,delta:number){
    if(!exhaustive)return;
    if(!remaining){consider(lines.slice(),changes,delta);return;}
    for(let i=index;i<sorted.length&&exhaustive;i++){
      const {line,i:position}=sorted[i];
      for(const option of options[i]){
        if(!exhaustive)break;
        if(option.edits>remaining)continue;
        lines[position]=option.line;
        visit(i+1,remaining-option.edits,changes,delta+option.delta);
      }
      lines[position]=line;
    }
  }
  for(let edits=0;edits<=3&&exhaustive;edits++) visit(0,edits,edits,0);
  return finish(pass?'TARGET_MET':exhaustive?'NO_FEASIBLE_TARGET':'SEARCH_LIMIT');
}
