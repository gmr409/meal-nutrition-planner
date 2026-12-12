import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';
function App(){return <main><header>Meal Nutrition Planner</header><section><p>PERSONAL NUTRITION WORKSPACE</p><h1>Plan your meals with purpose.</h1><p>Meal profiles, weekly planning and grocery management.</p></section><div className="grid">{['Meal library','Weekly planner','Grocery list'].map(name=><article key={name}><h2>{name}</h2><p>Implementation pending.</p></article>)}</div></main>}
createRoot(document.getElementById('root')!).render(<App/>);
