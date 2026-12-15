import archive from '../data/recipes/breakfast/mixed-berry-fig-greek-yogurt-bowl.json';
import {keys, totals, type Food, type Line, type Meal, type Class, type Profile} from './domain/engine';

export const id=()=>crypto.randomUUID();
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
export const offset=(date:string,n:number)=>{const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
export const photo='./assets/meals/mixed-berry-fig-greek-yogurt-bowl/illustration.webp';
export const blankFood=():Food=>({id:id(),name:'',state:'',department:'Other',source:'',sourceType:'USDA FoodData Central',retrieved:'',estimated:false,n:{},substituted:[],protein:null,carb:null,processed:null,group:null,allergens:'',allergyKnown:false});
export const blankLine=():Line=>({food:blankFood(),grams:null,amount:null,unit:'g',locked:true,low:null,high:null,step:5,optional:false});
export const blankMeal=(profile:Profile):Meal=>({id:id(),rev:'r1',parent:null,name:'',category:'',occasion:'breakfast',scoring:'breakfast',profile,servings:1,instructions:'',minutes:null,notes:'',url:'',caption:'',exclusions:'',lines:[blankLine()],kind:'original'});
export const seeds:Meal[]=archive.revisions.map(v=>({...blankMeal('beach-abs'),id:archive.id,rev:v.id,parent:v.parentRevisionId,name:archive.name,category:'Breakfast',kind:v.id==='r1'?'original':'optimized',notes:v.provenance,historical:true,photo:v.id==='r2'?photo:undefined,
 lines:v.ingredients.map(l=>({...blankLine(),grams:l.quantity.edibleGrams,amount:l.quantity.amount,unit:l.quantity.unit,food:{...blankFood(),id:l.ingredientId,name:l.name,estimated:true,department:/yogurt/i.test(l.name)?'Dairy & eggs':/banana|fig|berries/i.test(l.name)?'Produce':'Pantry'}}))}));
export type Entry={id:string;meal:string;rev:string;servings:number;occasion:string;scoring:Class|'';time:string;custom:string};
export type State={meals:Meal[]; foods:Food[]; plans:Record<string,Entry[]>; checked:Record<string,boolean>; profile:Profile; theme:string; targets:Record<string,{low:number|null;high:number|null;source:string}>; assessments:{id:string;rev:string;date:string;assessment:unknown;optimization?:unknown}[]};
export const initial:State={meals:seeds,foods:[],plans:{},checked:{},profile:'beach-abs',theme:'system',targets:{},assessments:[]};
export const storageKey='meal-nutrition-planner/site-v1';
export function load():State{try{return {...initial,...JSON.parse(localStorage.getItem(storageKey)??'{}')};}catch{return initial;}}
export const findMeal=(state:State,e:Entry)=>state.meals.find(m=>m.id===e.meal&&m.rev===e.rev);
export function daily(state:State,date:string){
 const rows=(state.plans[date]??[]).map(e=>{const meal=findMeal(state,e);return {e,meal,total:meal?totals(meal,e.servings):null};});
 return Object.fromEntries(keys.map(k=>[k,{partial:rows.reduce((n,r)=>n+(r.total?.[k].partial??0),0),missing:rows.filter(r=>!r.total||r.total[k].value===null).map(r=>(r.meal?.name??'Unavailable recipe')+' ('+r.e.id.slice(0,6)+')')}]));
}
export function groceries(state:State,start:string,end:string){
 const result=new Map<string,{id:string;name:string;department:string;state:string;amount:number;unit:string;missing:boolean}>();
 for(const [date,entries] of Object.entries(state.plans)){
  if(date<start||date>end)continue;
  for(const entry of entries){
   const meal=findMeal(state,entry);if(!meal)continue;
   for(const line of meal.lines){
    const amount=line.grams??line.amount, unit=line.grams===null?line.unit:'g';
    if(amount===0)continue;
    const key=JSON.stringify([line.food.id,line.food.state,unit]);
    const item=result.get(key)??{id:key,name:line.food.name,department:line.food.department,state:line.food.state,amount:0,unit,missing:false};
    item.amount+=(amount??0)*entry.servings/meal.servings; item.missing||=amount===null; result.set(key,item);
   }
  }
 }
 return [...result.values()].sort((a,b)=>a.department.localeCompare(b.department)||a.name.localeCompare(b.name));
}
