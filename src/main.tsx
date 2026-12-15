import React,{useEffect,useState,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {metrics, keys, classes, occasions, names, departments, groups, evaluate, parameters, type Meal, type Food, type Profile, type Class, type Line} from './domain/engine';
import {optimize} from './domain/optimize';
import {id,today,offset,photo,blankFood,blankLine,blankMeal,load,storageKey,findMeal,daily,groceries,type Entry,type State} from './workspace';
import { marked } from 'marked';
import './styles.css';

const fmt=(x:number|null|undefined,digits=2)=>x==null?'Unavailable':x.toLocaleString(undefined,{maximumFractionDigits:digits});
const score=(x:number|null|undefined)=>x==null?'—':x.toFixed(2);
const num=(s:string)=>s.trim()===''?null:Number(s);
const title=(s:string)=>s?s[0].toUpperCase()+s.slice(1):'Unclassified';
const dateLabel=(s:string)=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
const route=(m:Meal)=>'#meal/'+m.id+'/'+m.rev;
const go=(s:string)=>{location.hash=s;};
const nav=[['overview','Overview'],['analyze','Analyze meal'],['meals','Meal library'],['planner','Weekly planner'],['grocery','Grocery list'],['compare','Compare nutrition'],['ingredients','Ingredient library'],['standards','Nutrition standards'],['settings','Settings']];
const option=(v:string,label=title(v))=><option key={v} value={v}>{label}</option>;
const classOptions=()=>[option('','Choose scoring class'),...classes.map(v=>option(v))];
const profileOptions=()=>Object.entries(names).map(([v,l])=>option(v,l+' v1.1'));
const heading=(caption:string,name:string,description?:string)=><header className="page-heading"><p className="eyebrow">{caption}</p><h1>{name}</h1>{description&&<p>{description}</p>}</header>;
const field=(label:string,child:ReactNode)=><label>{label}{child}</label>;
const numberField=(label:string,value:number|null,change:(n:number|null)=>void,min=0,step='any')=>field(label,<input type="number" step={step} min={min} value={value??''} onChange={e=>change(num(e.target.value))}/>);
const box=(name:string,child:ReactNode)=><details open><summary>{name}</summary><div className="detail-body">{child}</div></details>;
function Macros({a}:{a:ReturnType<typeof evaluate>}){
 const {protein,carbs,fat}=a.n;
 if(protein==null||carbs==null||fat==null||protein+carbs+fat===0)return <p>Macro distribution unavailable.</p>;
 const values=[4*protein,4*carbs,9*fat], sum=values.reduce((n,v)=>n+v,0);
 return <><p>Estimated macro energy distribution</p><div className="macrobar" aria-hidden="true">{values.map((v,i)=><span key={i} style={{width:(100*v/sum)+'%'}}/>)}</div><p>{['Protein','Carbohydrates','Fat'].map((name,i)=>name+' '+fmt(100*values[i]/sum,1)+'%').join(' · ')}</p><small>Uses 4, 4 and 9 kcal per gram. Fiber and alcohol affect the estimate.</small></>;
}
function MetricTable({a,b}:{a:ReturnType<typeof evaluate>;b?:ReturnType<typeof evaluate>}){
 return <div className="scroll"><table><thead><tr><th>Nutrient per serving</th><th>{b?'Original':'Amount'}</th>{b&&<><th>Comparison</th><th>Change</th></>}</tr></thead><tbody>{keys.map(k=><tr key={k}><th>{metrics[k]}</th><td>{fmt(a.n[k])}{a.n[k]==null&&a.total[k].partial>0&&<small>Known partial {fmt(a.total[k].partial)}</small>}</td>{b&&<><td>{fmt(b.n[k])}</td><td>{a.n[k]==null||b.n[k]==null?'—':fmt(b.n[k]!-a.n[k]!)}</td></>}</tr>)}</tbody></table></div>;
}
function Assessment({a}:{a:ReturnType<typeof evaluate>}){
 const s=a.result;
 return <><p className="status">{a.status}{a.estimated?' · Estimated or provisional inputs':''}</p>{a.excluded.length>0&&<p>Excluded ingredients: {a.excluded.join(', ')}.</p>}{a.unknown&&<p>One or more ingredient exclusions or nutrient limits have unknown compliance.</p>}{a.violations.length>0&&<p>{a.violations.join(' · ')}</p>}{s?<><p>{s.score==null?'Score interval '+s.interval.map(x=>x.toFixed(2)).join(' to '):'Score '+score(s.score)+' / 100'} · {names[a.p!.profile]} v1.1 · {title(a.p!.scoring)} · Parameters v1.1</p><div className="scroll"><table><thead><tr><th>Criterion</th><th>Weight</th><th>Factor</th><th>Points</th><th>Deduction</th></tr></thead><tbody>{s.rows.map(r=><tr key={r.name}><th>{r.name}</th><td>{r.weight}</td><td>{fmt(r.factor,6)}</td><td>{fmt(r.points)}</td><td>{fmt(r.deduction)}</td></tr>)}</tbody></table></div><p className="muted">Energy band {a.p!.lower}–{a.p!.upper} kcal · Protein ≥ {a.p!.p} g · Fiber ≥ {a.p!.f} g · Unsaturated ratio ≥ {a.p!.u} · Saturated fat ≤ {a.p!.t} g · Added sugar ≤ {a.p!.a} g · Sodium ≤ {a.p!.n} mg</p></>:<p>Choose an explicit scoring class before weighing criteria.</p>}</>;
}
function FoodFields({food:f,update}:{food:Food;update:(f:Food)=>void}){
 const [basis,B]=useState<number|null>(100);
 const patch=(p:Partial<Food>)=>update({...f,...p});
 const str=(k:'name'|'state'|'source'|'allergens',label:string)=>field(label,<input value={f[k]} onChange={e=>patch({[k]:e.target.value})}/>);
 const fraction=(k:'protein'|'carb',label:string)=>field(label,<input type="number" min="0" max="1" step="any" value={f[k]??''} onChange={e=>patch({[k]:num(e.target.value)})}/>);
 return <><div className="form-grid">{str('name','Ingredient name')}{str('state','Preparation state')}{field('Grocery department',<select value={f.department} onChange={e=>patch({department:e.target.value})}>{departments.map(x=>option(x,x))}</select>)}
 {field('Source type',<select value={f.sourceType} onChange={e=>patch({sourceType:e.target.value})}>{['USDA FoodData Central','Manufacturer label','Documented generic estimate'].map(x=>option(x,x))}</select>)}
 {str('source','FDC ID, label URL or source/version')}{field('Retrieved on',<input type="date" value={f.retrieved} onChange={e=>patch({retrieved:e.target.value})}/>)}
 {fraction('protein','Eligible protein share (0–1)')}{fraction('carb','Qualifying carb share (0–1)')}{field('Discretionary processing',<select value={f.processed===null?'':String(f.processed)} onChange={e=>patch({processed:e.target.value===''?null:e.target.value==='true'})}>{option('','Unknown')}{option('false','No')}{option('true','Yes')}</select>)}
 {field('Primary Power group',<select value={f.group??'unknown'} onChange={e=>patch({group:e.target.value==='unknown'?null:e.target.value})}>{option('unknown','Unknown')}{option('','No group')}{groups.map(g=>option(g,g))}</select>)}
 {str('allergens','Documented allergens (comma separated)')}
 <label className="check"><input type="checkbox" checked={f.allergyKnown} onChange={e=>patch({allergyKnown:e.target.checked})}/> Allergen status reviewed</label>
 <label className="check"><input type="checkbox" checked={f.estimated} onChange={e=>patch({estimated:e.target.checked})}/> Source values are estimates</label></div>
 <details><summary>Nutrient amounts and source basis</summary><div className="detail-body"><p className="muted">Leave unknown values blank. Enter zero only when the source supports it. Mark any generic substitution and record its source above.</p>{numberField('Source serving size in grams (100 for per-100 g data)',basis,v=>B(v),.01)}<div className="form-grid nutrients">{keys.map(k=><div key={k}>{numberField(metrics[k],f.n[k]==null||!basis?null:Number((f.n[k]!*basis/100).toPrecision(12)),v=>{if(basis&&basis>0)patch({n:{...f.n,[k]:v==null?null:100*v/basis}});})}<label className="check"><input type="checkbox" checked={f.substituted.includes(k)} onChange={e=>patch({substituted:e.target.checked?[...f.substituted,k]:f.substituted.filter(x=>x!==k)})}/> Generic estimate</label></div>)}</div></div></details></>;
}
function App(){
 const [state,set]=useState(load),[path,setPath]=useState(location.hash.slice(1)||'overview'),[date,setDate]=useState(today),[notice,setNotice]=useState('');
 const [storageError,setStorageError]=useState(false);
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));setStorageError(false);}catch{setStorageError(true);}document.documentElement.dataset.theme=state.theme;},[state]);
 useEffect(()=>{const listener=()=>{setPath(location.hash.slice(1)||'overview');setNotice('');window.scrollTo(0,0);};addEventListener('hashchange',listener);return()=>removeEventListener('hashchange',listener);},[]);
 const [page,rid,rev]=path.split('/');
 const meal=state.meals.find(m=>m.id===rid&&m.rev===rev);
 const latest=[...new Map(state.meals.map(m=>[m.id,m])).values()].reverse();
 const save=(draft:Meal,assessment?:unknown,optimization?:unknown)=>{
  const searchRecord=optimization as {original?:Meal;status?:string}|undefined;
  const original=searchRecord?.original;
  const versions=state.meals.filter(m=>m.id===draft.id);
  const source=versions.find(m=>m.rev===draft.rev);
  const baseline=original&&JSON.stringify(source)!==JSON.stringify(original)?{...original,kind:source?'revision' as const:'original' as const,rev:'r'+(versions.length+1),parent:source?.rev??null}:null;
  const saved={...draft,rev:'r'+(versions.length+(baseline?2:1)),parent:baseline?.rev??(versions.length?draft.rev:null),kind:searchRecord?.status==='TARGET_MET'?'optimized' as const:versions.length||baseline?'revision' as const:'original' as const};
  set(s=>({...s,meals:[...s.meals,...(baseline?[baseline]:[]),saved],assessments:assessment?[...s.assessments,{id:saved.id,rev:saved.rev,date:new Date().toISOString(),assessment,optimization}]:s.assessments}));
  go(route(saved));
 };
 const plan=(e:Entry[])=>set(s=>({...s,plans:{...s.plans,[date]:e}}));
 const add=(m:Meal)=>{plan([...(state.plans[date]??[]),{id:id(),meal:m.id,rev:m.rev,servings:1,occasion:m.occasion,scoring:m.scoring,time:'',custom:''}]);go('planner');};
 const profilePicker=field('Active nutrition profile',<select value={state.profile} onChange={e=>set(s=>({...s,profile:e.target.value as Profile}))}>{profileOptions()}</select>);

 return <div className="shell"><aside><a className="brand" href="#overview"><span className="brand-mark">MNP</span><span>Meal Nutrition<br/>Planner</span></a><nav aria-label="Workspace">{nav.map(([v,label])=><a key={v} aria-current={(v===page||v==='meals'&&page==='meal')?'page':undefined} href={'#'+v}>{label}</a>)}</nav><div className="sidebar-foot">MNP v2.1<br/><span>Personal workspace</span></div></aside>
 <main><div className="topline"><span>MEAL NUTRITION PLANNER</span><span>{dateLabel(today())}</span></div>
 {storageError&&<p className="alert" role="alert">Browser storage is unavailable or full. Changes are only available in this open tab.</p>}
 {notice&&<p className="alert" role="status">{notice}</p>}
 {page==='overview'&&<>{heading('Workspace','Overview','Analyze meals, compare recipe revisions, and plan what goes on your grocery list.')}
 <section className="hero"><div className="hero-copy"><p className="eyebrow">MEAL ANALYSIS</p><h2>Build your next meal.</h2><p>Evaluate a recipe against your selected profile and search for a feasible version scoring 95 or higher.</p><div className="actions"><a className="button primary" href="#analyze">Analyze a meal</a><a className="button" href="#planner">Open weekly planner</a></div></div><img src={photo} alt="Illustrative Greek yogurt bowl with sliced bananas, fig, berries and peanut butter"/></section>
 <div className="stat-grid"><article>{profilePicker}<small>MNP v2.1 · Profile v1.1</small></article><article><span>Saved recipes</span><strong>{latest.length}</strong><a href="#meals">Meal library</a></article><article><span>Meals planned today</span><strong>{(state.plans[today()]??[]).length}</strong><button className="text-button" onClick={()=>{setDate(today());go('planner');}}>View today</button></article></div>
 <section className="dashboard-lower"><article className="panel"><div className="section-head"><h2>Meal library</h2><a href="#meals">View library</a></div>{latest.length?latest.slice(0,3).map(m=><a className="list-row" href={route(m)} key={m.id}><div><strong>{m.name}</strong><small>{title(m.category||m.occasion)} · {m.rev}</small></div><span className="tag">{m.historical?'Provisional':m.kind==='optimized'?'Optimized':'Saved'}</span></a>):<p>No saved meals yet.</p>}</article>
 <article className="panel"><h2>Today’s plan</h2>{(state.plans[today()]??[]).length?(state.plans[today()]??[]).map(e=><div key={e.id} className="list-row"><strong>{findMeal(state,e)?.name}</strong><span>{fmt(e.servings)} servings</span></div>):<p>No meals planned for today.</p>}<a href="#grocery">Build a grocery list from your plan</a></article></section></>}
 {page==='meals'&&<Library meals={latest}/>}
 {page==='meal'&&(meal?<MealPage key={path} meal={meal} state={state} add={()=>add(meal)}/>:heading('Meal library','Recipe unavailable'))}
 {page==='analyze'&&<Editor key={path} draft={meal??blankMeal(state.profile)} foods={state.foods} save={save}/>}
 {page==='planner'&&<Planner state={state} date={date} setDate={setDate} update={plan}/>}
 {page==='grocery'&&<Grocery state={state} date={date} check={(key,value)=>set(s=>({...s,checked:{...s.checked,[key]:value}}))}/>}
 {page==='compare'&&<Compare key={path} meals={state.meals} profile={state.profile} initialId={rid}/>}
 {page==='ingredients'&&<Ingredients foods={state.foods} save={f=>{set(s=>({...s,foods:[...s.foods.filter(x=>x.id!==f.id),f]}));setNotice('Ingredient saved. Existing recipe revisions retain their source snapshots.');}}/>}
 {page==='standards'&&<Standards/>}
 {page==='settings'&&<>{heading('Workspace','Settings')}<section className="panel form-grid">{profilePicker}{field('Appearance',<select value={state.theme} onChange={e=>set(s=>({...s,theme:e.target.value}))}>{option('system','System')}{option('light','Botanical')}{option('dark','Graphite')}</select>)}</section><section className="panel"><h2>Local storage</h2><p>Recipes, ingredients, assessments, plans and grocery checks stay in this browser.</p><button onClick={()=>download('mnp-workspace.json',JSON.stringify(state,null,2),'application/json')}>Export workspace</button></section><section className="panel"><h2>Daily targets</h2><p>Optional bounds apply separately to daily totals. Record a source for each target.</p>{keys.slice(0,5).map(k=>{const t=state.targets[k]??{low:null,high:null,source:''};const change=(p:Partial<typeof t>)=>set(s=>({...s,targets:{...s.targets,[k]:{...t,...p}}}));return <div key={k} className="form-grid target"><strong>{metrics[k]}</strong>{numberField('Lower bound',t.low,v=>change({low:v}))}{numberField('Upper bound',t.high,v=>change({high:v}))}{field('Target source',<input value={t.source} onChange={e=>change({source:e.target.value})}/>)}</div>;})}</section></>}
 <footer>Meal Nutrition Planner · MNP v2.1</footer></main></div>;
}
function Library({meals}:{meals:Meal[]}){
 const [query,Q]=useState(''),[category,C]=useState('');
 const list=meals.filter(m=>m.name.toLowerCase().includes(query.toLowerCase())&&(!category||(m.category||m.occasion).toLowerCase()===category.toLowerCase()));
 return <>{heading('Recipes','Meal library','Open a recipe to review its ingredients, nutrition and revision history.')}<div className="toolbar">{field('Search recipes',<input type="search" placeholder="Search by name" value={query} onChange={e=>Q(e.target.value)}/>)}{field('Category',<select value={category} onChange={e=>C(e.target.value)}>{option('','All categories')}{[...new Set(meals.map(m=>m.category||m.occasion))].map(v=>option(v))}</select>)}<a className="button primary" href="#analyze">New recipe</a></div><div className="cards">{list.map(m=><article className="panel meal-card" key={m.id}>{m.photo&&<img src={m.photo} alt="Illustrative yogurt bowl"/>}<div><p className="eyebrow">{title(m.category||m.occasion)} · {m.rev}</p><h2><a href={route(m)}>{m.name}</a></h2><p>{m.historical?'Historical recipe · Provisional':title(m.kind)}</p></div></article>)}</div>{!list.length&&<p>No recipes match your search.</p>}</>;
}
function MealPage({meal:m,state,add}:{meal:Meal;state:State;add:()=>void}){
 const a=evaluate(m),history=state.meals.filter(x=>x.id===m.id);
 return <><section className={'meal-hero panel '+(m.photo?'with-photo':'')}><div><p className="eyebrow">{title(m.category||m.occasion)} · {m.rev} · {title(m.kind)}</p><h1>{m.name}</h1><div className="score">{score(a.result?.score)} <small>/ 100</small></div><p>{a.status}{m.historical?' · Historical recipe':' · '+names[m.profile]}</p><p>{m.notes}</p><div className="actions"><button className="primary" onClick={add}>Add to meal plan</button><a className="button" href={'#analyze/'+m.id+'/'+m.rev}>Analyze or optimize</a><a className="button" href={'#compare/'+m.id}>Compare revisions</a></div></div>{m.photo&&<img src={m.photo} alt="Generated illustration of the proposed Greek yogurt bowl"/>}</section>
 <div className="stat-grid">{(['energy','protein','fiber'] as const).map(k=><article key={k}><span>{metrics[k]}</span><strong>{fmt(a.n[k])}</strong></article>)}</div>
 <div className="meal-details">{box('Ingredients & portions',<><p>Recipe yield: {fmt(m.servings)} servings</p><ol>{m.lines.filter(l=>l.grams!==0).map((l,i)=><li key={i}>{l.food.name} · {l.grams==null?fmt(l.amount)+' '+l.unit+' (edible mass unresolved)':fmt(l.grams)+' g'}<small>{[l.food.state,l.food.sourceType,l.food.source,l.food.retrieved].filter(Boolean).join(' · ')||'Nutrient source unavailable'}</small><small>{l.food.allergyKnown?(l.food.allergens||'No documented allergens'):'Allergen status unknown'}</small></li>)}</ol></>)}{box('Weighted assessment',<Assessment a={a}/>)}</div>
 {box('Preparation instructions',<><p>{m.instructions||'Preparation unavailable.'}</p><p>Minutes: {fmt(m.minutes)}</p>{m.url&&<p>Recipe source: {m.url}</p>}{m.caption&&<p className="pre">{m.caption}</p>}</>)}
 {box('Full nutritional profile',<><Macros a={a}/><MetricTable a={a}/></>)}
 {box('Recipe history',<><p className="muted">{m.id}</p><div className="actions">{history.map(x=><a className="button" key={x.rev} href={route(x)}>{x.rev} · {title(x.kind)}</a>)}</div>{m.historical&&<p>Archived score {m.rev==='r1'?'89':'97'}. The archive does not identify a profile or contain enough sourced data for a current score.</p>}</>)}</>;
}
function Editor({draft,foods,save}:{draft:Meal;foods:Food[];save:(m:Meal,a?:unknown,o?:unknown)=>void}){
 const [m,M]=useState(draft),[analysis,A]=useState(false),[search,S]=useState<ReturnType<typeof optimize>|null>(null),[error,E]=useState('');
 const patch=(p:Partial<Meal>)=>{M({...m,...p});A(false);S(null);E('');};
 const line=(i:number,p:Partial<Line>)=>patch({lines:m.lines.map((l,j)=>i===j?{...l,...p}:l)});
 const evaluated=evaluate(m);
 const valid=()=>{if(!m.name.trim()||!m.lines.some(l=>!l.addition)||m.lines.some(l=>!l.food.name.trim())||evaluated.status==='INVALID_INPUT'){E('Enter a recipe name, name each ingredient and review the yield and nutrient values.');return false;}return true;};
 const snapshot=(meal:Meal)=>({...meal,lines:meal.lines.filter(l=>!l.addition||l.grams!==0),historical:false});
 return <>{heading('Meal workspace',draft.name?'Analyze or optimize recipe':'Analyze a meal','Enter ingredient portions and nutrient sources, then evaluate your meal using MNP v2.1.')}
 <section className="panel"><h2>Recipe details</h2><div className="form-grid">
 {field('Recipe name',<input value={m.name} onChange={e=>patch({name:e.target.value})}/>)}
 {field('Recipe category',<input value={m.category} onChange={e=>patch({category:e.target.value})}/>)}
 {field('Meal occasion',<select value={m.occasion} onChange={e=>{const v=e.target.value;patch({occasion:v,scoring:v==='custom'?'':classes.includes(v as Class)?v as Class:'snack'});}}>{occasions.map(v=>option(v))}</select>)}
 {field('Scoring class',<select value={m.scoring} onChange={e=>patch({scoring:e.target.value as Class|''})}>{classOptions()}</select>)}
 {field('Nutrition profile',<select value={m.profile} onChange={e=>patch({profile:e.target.value as Profile})}>{profileOptions()}</select>)}
 {numberField('Recipe yield (servings)',m.servings,v=>patch({servings:v??0}),.01)}
 {numberField('Preparation time (minutes)',m.minutes,v=>patch({minutes:v}))}
 {field('Allergens or ingredients to exclude',<input value={m.exclusions} placeholder="Comma-separated items" onChange={e=>patch({exclusions:e.target.value})}/>)}</div>
 <details><summary>Hard nutrient limits per serving</summary><div className="detail-body"><p>Enter any explicit upper bounds for this meal. Leave other values blank.</p><div className="form-grid">{keys.map(k=><React.Fragment key={k}>{numberField(metrics[k],m.limits?.[k]??null,v=>{const limits={...m.limits};if(v===null)delete limits[k];else if(v>=0)limits[k]=v;patch({limits});})}</React.Fragment>)}</div></div></details>
 {field('Preparation instructions',<textarea rows={3} value={m.instructions} onChange={e=>patch({instructions:e.target.value})}/>)}
 <details><summary>Capture an Instagram recipe</summary><div className="detail-body"><p>Paste the post URL and caption. Review the text and enter the ingredient portions and nutrient sources below.</p>{field('Instagram post URL',<input type="url" placeholder="https://www.instagram.com/p/…" value={m.url} onChange={e=>patch({url:e.target.value})}/>)}{field('Caption or recipe text',<textarea rows={4} value={m.caption} onChange={e=>patch({caption:e.target.value})}/>)}
 <button onClick={()=>{if(!m.caption.trim()){E('Paste the caption or recipe text first.');return;}const lines=m.caption.split('\n').flatMap(s=>{const match=s.trim().match(/^(?:[-•]\s*)?(\d+(?:\.\d+)?)\s*g\s+(.+)$/i);return match?[{...blankLine(),grams:Number(match[1]),amount:Number(match[1]),food:{...blankFood(),name:match[2]}}]:[];});patch({instructions:m.instructions||m.caption,lines:lines.length&&m.lines.every(l=>!l.food.name)?lines:[...m.lines,...lines]});if(!lines.length)E('Caption kept. Enter ingredient portions below. The capture tool recognizes lines such as “150 g plain Greek yogurt”.');}}>Capture pasted text</button></div></details></section>
 <section className="panel"><div className="section-head"><h2>Ingredients & portions</h2><button onClick={()=>patch({lines:[...m.lines,blankLine()]})}>Add ingredient</button></div>
 {m.lines.map((l,i)=><details key={i} open={i===0||undefined}><summary>{l.food.name||'Ingredient '+(i+1)} · {l.grams==null?'Mass unresolved':fmt(l.grams)+' g'}</summary><div className="detail-body">
 {foods.length>0&&field('Load ingredient from library',<select value="" onChange={e=>{const f=foods.find(x=>x.id===e.target.value);if(f)line(i,{food:f});}}>{option('','Choose a saved ingredient')}{foods.map(f=>option(f.id,f.name+' · '+f.state))}</select>)}
 <div className="form-grid">{numberField('Edible grams in whole recipe',l.grams,v=>line(i,{grams:v,...(v===null?{}:{amount:v,unit:'g'})}))}{l.grams===null&&l.amount!==null&&<p>Archived quantity: {l.amount} {l.unit}</p>}</div>
 <FoodFields food={l.food} update={food=>line(i,{food})}/>
 <details><summary>Optimization bounds</summary><div className="detail-body"><div className="form-grid">
 <label className="check"><input type="checkbox" checked={!l.locked} onChange={e=>line(i,{locked:!e.target.checked})}/> Allow changes to this line</label>
 <label className="check"><input type="checkbox" checked={l.optional} onChange={e=>line(i,{optional:e.target.checked})}/> Allow removal</label>
 <label className="check"><input type="checkbox" checked={!!l.addition} onChange={e=>line(i,{addition:e.target.checked,...(e.target.checked?{grams:0,locked:false}:{})})}/> Allow as a complementary addition</label>
 {numberField('Minimum grams',l.low,v=>line(i,{low:v}))}{numberField('Maximum grams',l.high,v=>line(i,{high:v}))}{numberField('Step size (g)',l.step,v=>line(i,{step:v??0}),.001)}</div>
 {foods.filter(f=>f.id!==l.food.id).length>0&&field('Approved equivalent substitutions',<select multiple value={(l.alternatives??[]).map(f=>f.id)} onChange={e=>{const ids=Array.from(e.target.selectedOptions,o=>o.value);line(i,{alternatives:foods.filter(f=>ids.includes(f.id))});}}>{foods.filter(f=>f.id!==l.food.id).map(f=>option(f.id,f.name))}</select>)}</div></details>
 <button onClick={()=>patch({lines:m.lines.filter((_,j)=>i!==j)})}>Remove ingredient</button>
 </div></details>)}
 </section>
 {error&&<p role="alert" className="alert">{error}</p>}
 <div className="actions editor-actions"><button className="primary" onClick={()=>{if(valid())A(true);}}>Run assessment</button><button onClick={()=>{if(valid()){A(true);S(optimize(m));}}}>Optimize to 95+</button><button onClick={()=>{if(valid())save(snapshot(m),evaluate(snapshot(m)));}}>Save recipe revision</button></div>
 {analysis&&<section className="panel" aria-live="polite"><h2>Meal assessment</h2><Assessment a={evaluated}/><details><summary>View nutrition</summary><div className="detail-body"><MetricTable a={evaluated}/></div></details></section>}
 {search&&<section className="panel"><h2>Optimization result</h2><p className="status">{search.status.replaceAll('_',' ')}</p><p>{search.count.toLocaleString()} unique candidates · {search.exhaustive&&search.count>0?'Finite search exhausted':search.count===0?'Search did not run':'Search limit reached'} · Up to 3 changed ingredient lines and 10,000 candidates.</p>
 {search.status==='INCOMPLETE'&&<p>Resolve missing scoring inputs and review allergen compliance before searching.</p>}
 {search.status==='INVALID_INPUT'&&<p>Review minimum, maximum and step for each unlocked ingredient.</p>}
 {search.best?<><p>Original {score(evaluated.result?.score)} · Candidate {score(search.best.evaluation.result?.score)} · Change {fmt(search.best.evaluation.result!.score!-evaluated.result!.score!)} points · {search.best.changes} changed lines</p><ul>{search.best.meal.lines.flatMap((l,i)=>l.grams!==m.lines[i].grams||l.food.id!==m.lines[i].food.id?[<li key={i}>{m.lines[i].food.name} ({fmt(m.lines[i].grams)} g) to {l.food.name} ({fmt(l.grams)} g)</li>]:[])}</ul><button className="primary" onClick={()=>{const best=search.best!;const candidate=snapshot(best.meal);save(candidate,best.evaluation,{status:search.status,count:search.count,exhaustive:search.exhaustive,changes:best.changes,distance:best.distance,before:evaluated,original:snapshot(m)});}}>Save {search.status==='TARGET_MET'?'optimized meal':'best candidate'}</button><details><summary>Compare nutrients</summary><div className="detail-body"><MetricTable a={evaluated} b={search.best.evaluation}/></div></details><details><summary>Candidate deductions</summary><div className="detail-body"><Assessment a={search.best.evaluation}/></div></details></>:<p>No feasible candidate was found within the configured boundaries and scoring class.</p>}</section>}
 </>;
}
function Ingredients({foods,save}:{foods:Food[];save:(f:Food)=>void}){
 const [f,F]=useState(blankFood),[err,E]=useState('');
 return <>{heading('Sources','Ingredient library','Save a sourced ingredient once and reuse it in future recipe revisions.')}<div className="split"><section className="panel"><h2>Saved ingredients</h2><button onClick={()=>{F(blankFood());E('');}}>New ingredient</button>{foods.map(x=><button className="list-row" key={x.id} onClick={()=>{F(x);E('');}}>{x.name} · {x.state}</button>)}{!foods.length&&<p>No ingredients saved yet.</p>}</section><section className="panel"><h2>Ingredient record</h2><FoodFields food={f} update={F}/>{err&&<p role="alert">{err}</p>}<button className="primary" onClick={()=>{if(!f.name.trim()||!f.state.trim()||!f.source.trim()||!f.retrieved){E('Enter a name, preparation state, source and retrieval date.');return;}E('');save(f);}}>Save ingredient</button></section></div></>;
}
function Planner({state,date,setDate,update}:{state:State;date:string;setDate:(d:string)=>void;update:(e:Entry[])=>void}){
 const [selected,S]=useState('');
 const entries=state.plans[date]??[];
 const edit=(i:number,p:Partial<Entry>)=>update(entries.map((e,j)=>i===j?{...e,...p}:e));
 const stats=daily(state,date);
 const monday=offset(date,-((new Date(date+'T12:00:00Z').getUTCDay()+6)%7));
 return <>{heading('Plan','Weekly planner','Choose a day, add meals in order, and adjust serving sizes.')}
 <div className="toolbar"><button onClick={()=>setDate(offset(date,-7))}>Previous week</button>{field('Plan date',<input type="date" value={date} onChange={e=>{if(e.target.value)setDate(e.target.value);}}/>)}<button onClick={()=>setDate(offset(date,7))}>Next week</button></div>
 <div className="week">{Array.from({length:7},(_,i)=>offset(monday,i)).map(d=><button key={d} aria-pressed={date===d} onClick={()=>setDate(d)}><strong>{dateLabel(d)}</strong><small>{(state.plans[d]??[]).length} meals</small></button>)}</div>
 <section className="panel"><h2>{dateLabel(date)}</h2><div className="toolbar">{field('Saved recipe revision',<select value={selected} onChange={e=>S(e.target.value)}>{option('','Choose a recipe')}{state.meals.map(m=>option(m.id+'/'+m.rev,m.name+' · '+m.rev))}</select>)}<button className="primary" disabled={!selected} onClick={()=>{const m=state.meals.find(x=>x.id+'/'+x.rev===selected);if(m)update([...entries,{id:id(),meal:m.id,rev:m.rev,occasion:m.occasion,scoring:m.scoring,servings:1,time:'',custom:''}]);}}>Add meal</button></div>
 {!entries.length&&<p>No meals planned for this day.</p>}
 {entries.map((e,i)=>{const m=findMeal(state,e),a=m?evaluate({...m,scoring:e.scoring},e.servings):null;return <article className="plan-entry" key={e.id}><div className="section-head"><h3>{m?<a href={route(m)}>{m.name} · {m.rev}</a>:'Recipe unavailable'}</h3><span className="tag">{a?score(a.result?.score)+' · '+a.status:'Unavailable'}</span></div><div className="form-grid">
 {field('Occasion',<select value={e.occasion} onChange={ev=>{const v=ev.target.value;edit(i,{occasion:v,scoring:v==='custom'?'':classes.includes(v as Class)?v as Class:'snack'});}}>{occasions.map(v=>option(v))}</select>)}
 {e.occasion==='custom'&&field('Custom occasion label',<input value={e.custom} onChange={ev=>edit(i,{custom:ev.target.value})}/>)}
 {field('Scoring class',<select value={e.scoring} onChange={ev=>edit(i,{scoring:ev.target.value as Class|''})}>{classOptions()}</select>)}
 {numberField('Servings',e.servings,v=>{if(v!=null&&Number.isFinite(v)&&v>0)edit(i,{servings:v});},.01)}
 {field('Time',<input type="time" value={e.time} onChange={ev=>edit(i,{time:ev.target.value})}/>)}</div><div className="actions">
 <button disabled={i===0} onClick={()=>{const copy=entries.slice();[copy[i-1],copy[i]]=[copy[i],copy[i-1]];update(copy);}}>Move up</button>
 <button disabled={i===entries.length-1} onClick={()=>{const copy=entries.slice();[copy[i+1],copy[i]]=[copy[i],copy[i+1]];update(copy);}}>Move down</button><button onClick={()=>update(entries.filter(x=>x.id!==e.id))}>Remove meal</button></div></article>;})}</section>
 {box('Daily nutrition totals',<><p>{entries.length?'Totals reflect planned portions.':'Zero planned servings.'}</p><div className="scroll"><table><thead><tr><th>Nutrient</th><th>Planned total</th><th>Daily target status</th></tr></thead><tbody>{keys.map(k=>{const n=stats[k],t=state.targets[k];let label='Not configured';if(t?.source.trim()&&(t.low!==null||t.high!==null)){label=n.missing.length?'Incomplete':t.low!==null&&t.high!==null&&t.low>t.high?'Invalid target bounds':t.low!==null&&n.partial<t.low?'Below by '+fmt(t.low-n.partial):t.high!==null&&n.partial>t.high?'Above by '+fmt(n.partial-t.high):'Within configured bounds';}return <tr key={k}><th>{metrics[k]}</th><td>{n.missing.length?'Unavailable · Known partial '+fmt(n.partial):fmt(n.partial)}{n.missing.length>0&&<small>{n.missing.join(', ')}</small>}</td><td>{label}</td></tr>;})}</tbody></table></div></>)}
 <a className="button" href="#grocery">Open grocery list</a></>;
}
function download(name:string,data:string,mime:string){const url=URL.createObjectURL(new Blob([data],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function Grocery({state,date,check}:{state:State;date:string;check:(id:string,b:boolean)=>void}){
 const [start,S]=useState(date),[end,E]=useState(date);
 const list=groceries(state,start,end);
 const print=(i:typeof list[number])=>[i.name,i.state,'·',fmt(i.amount),i.unit,i.missing?'(partial)':''].filter(Boolean).join(' ');
 const checked=(key:string)=>JSON.stringify([start,end,key]);
 return <>{heading('Shop','Grocery list','Combine compatible ingredient quantities from planned meals.')}<div className="toolbar">{field('From',<input type="date" value={start} onChange={e=>S(e.target.value)}/>)}{field('Through',<input type="date" value={end} onChange={e=>E(e.target.value)}/>)}<button onClick={()=>E(offset(start,6))} disabled={!start}>Use 7 days</button><button className="primary" disabled={!list.length} onClick={()=>download('mnp-grocery-list.txt',list.map(i=>(state.checked[checked(i.id)]?'[x] ':'[ ] ')+i.department+' / '+print(i)).join('\n'),'text/plain')}>Export list</button></div>
 {!start||!end||start>end?<p className="alert">Choose a valid date range.</p>:!list.length?<article className="panel"><h2>No groceries for these dates</h2><p>Add a saved recipe to the weekly planner to build your list.</p><a href="#planner">Open weekly planner</a></article>:<><p>{list.filter(i=>state.checked[checked(i.id)]).length} of {list.length} items checked</p><div className="cards">{[...new Set(list.map(i=>i.department))].map(d=><section className="panel" key={d}><h2>{d}</h2>{list.filter(i=>i.department===d).map(i=><label className={'grocery-row '+(state.checked[checked(i.id)]?'done':'')} key={i.id}><input type="checkbox" checked={!!state.checked[checked(i.id)]} onChange={e=>check(checked(i.id),e.target.checked)}/><span><strong>{i.name}</strong><small>{i.state||'Preparation state unavailable'}</small></span><span>{fmt(i.amount)} {i.unit}{i.missing?' · Partial':''}</span></label>)}</section>)}</div></>}</>;
}
function Compare({meals,profile,initialId}:{meals:Meal[];profile:Profile;initialId?:string}){
 const get=(m:Meal)=>m.id+'/'+m.rev;
 const group=meals.filter(m=>m.id===initialId);
 const [left,L]=useState(group[0]?get(group[0]):meals[0]?get(meals[0]):''),[right,R]=useState(group[1]?get(group[1]):meals[1]?get(meals[1]):''),[p,P]=useState(profile),[c,C]=useState<Class|''>(group[0]?.scoring||'breakfast');
 const a=meals.find(m=>get(m)===left),b=meals.find(m=>get(m)===right), evaluateAs=(m:Meal)=>evaluate({...m,profile:p,scoring:c});
 const opts=[option('','Choose a revision'),...meals.map(m=>option(get(m),m.name+' · '+m.rev))];
 return <>{heading('Meal analysis','Compare nutrition','Review two recipe revisions using the same nutrition profile and scoring class.')}<div className="toolbar">{field('Original',<select value={left} onChange={e=>L(e.target.value)}>{opts}</select>)}{field('Comparison',<select value={right} onChange={e=>R(e.target.value)}>{opts}</select>)}{field('Profile',<select value={p} onChange={e=>P(e.target.value as Profile)}>{profileOptions()}</select>)}{field('Scoring class',<select value={c} onChange={e=>C(e.target.value as Class|'' )}>{classOptions()}</select>)}</div>{a&&b&&<><div className="cards">{[a,b].map((m,i)=><section className="panel" key={i}><h2>{m.name} · {m.rev}</h2><Assessment a={evaluateAs(m)}/></section>)}</div><section className="panel"><h2>Nutrient difference per serving</h2><MetricTable a={evaluateAs(a)} b={evaluateAs(b)}/></section></>}</>;
}
const standards=import.meta.glob('../docs/standards/**/*.md',{query:'?raw',import:'default',eager:true}) as Record<string,string>;
const documents=[
 ['mnp-v2.1.md','MNP v2.1'],
 ['meal-evaluation-methodology.md','Meal evaluation'],
 ['meal-optimization-methodology.md','Meal optimization'],
 ['meal-classification-and-planning.md','Classification and planning'],
 ['nutrition-profiles/beach-abs.md','Beach Abs'],
 ['nutrition-profiles/abs-diet.md','Abs Diet'],
 ['nutrition-profiles/south-beach.md','South Beach']
];
function Standards(){
 const [doc,D]=useState(documents[1][0]),[p,P]=useState<Profile>('beach-abs'),[c,C]=useState<Class>('breakfast');
 const settings=parameters(p,c);
 const raw=standards['../docs/standards/'+doc].replace(/\]\((?!https?:)([^)]+\.md)(#[^)]+)?\)/g,(_m,target:string)=>'](https://github.com/gmr409/meal-nutrition-planner/blob/f4e11fd/docs/standards/'+(doc.includes('/')&&!target.startsWith('../')?'nutrition-profiles/':'')+target.replace(/^\.\.\//,'')+')');
 return <>{heading('Reference','Nutrition standards','Approved formulas, thresholds, deductions, missing-data rules, nutrient sources and worked test cases.')}
 <section className="panel"><h2>Resolved profile parameters</h2><div className="toolbar">{field('Profile',<select value={p} onChange={e=>P(e.target.value as Profile)}>{profileOptions()}</select>)}{field('Scoring class',<select value={c} onChange={e=>C(e.target.value as Class)}>{classes.map(v=>option(v))}</select>)}</div><p>{settings.lower}–{settings.upper} kcal · Protein ≥ {settings.p} g · Fiber ≥ {settings.f} g · Unsaturated ratio ≥ {settings.u} · Saturated fat ≤ {settings.t} g · Added sugar ≤ {settings.a} g · Sodium ≤ {settings.n} mg{settings.power===null?'':' · Power groups '+settings.power}</p></section>
 <section className="panel standards"><div className="toolbar">{field('Methodology or profile',<select value={doc} onChange={e=>D(e.target.value)}>{documents.map(([v,l])=>option(v,l))}</select>)}</div><div className="scroll" dangerouslySetInnerHTML={{__html:marked.parse(raw,{async:false})}}/></section></>;
}
createRoot(document.getElementById('root')!).render(<App/>);
