import {useRef,useState} from 'react';
import {AnimatePresence,motion as Motion,useReducedMotion} from 'framer-motion';
import {Link} from 'react-router-dom';
const chapters=[
{label:'The beginning',word:'MATTER',title:'Nothing is just waste.',copy:'Reclaimed towels and concrete. Everyday materials, given another life through the artist’s hands.',image:'surface-folds.webp',alt:'Painted folds of the finished IKA vase',note:'The finished surface reveals its folded construction.'},
{label:'The form',word:'FORM',title:'Strength, given a shape.',copy:'A sculptural flower vase. In IKA, the artist connects physical presence with endurance and rebuilding.',image:'front.webp',alt:'Front view of IKA VASE 1',note:'VASE 1 / photographed front view'},
{label:'The memory',word:'MEMORY',title:'You know this story.',copy:'Ali and Simbi. School days and shared lessons, painted into a surface you can return to.',image:'paint-detail.webp',alt:'Reading scene painted onto IKA',note:'A close look at the painted narrative'},
{label:'The encounter',word:'IKA',title:'Now, make it personal.',copy:'Move around the photographed views. Look closer at the brushwork. Meet the maker behind the object.',image:'rear.webp',alt:'Painted school procession on the rear of IKA',note:'Original photography / Anietie James Ekiko & Collaborating Artists'}];
export default function ExhibitionJourney(){const [step,setStep]=useState(0),reduce=useReducedMotion(),pointer=useRef(null),c=chapters[step];
function change(n){setStep(Math.max(0,Math.min(chapters.length-1,n)));}
return <section className="encounter-journey" aria-label="Guided IKA exhibition">
<header><span>LUVPOTION PRESENTS / METAVASE</span><Link to="/exhibitions">All exhibitions</Link></header>
<div className="encounter-stage" onPointerDown={e=>{pointer.current=e.target.closest("button,a")?null:{x:e.clientX,y:e.clientY};}} onPointerUp={e=>{const p=pointer.current;if(p&&Math.abs(e.clientX-p.x)>55&&Math.abs(e.clientY-p.y)<45)change(step+(e.clientX<p.x?1:-1));pointer.current=null;}} onPointerCancel={()=>{pointer.current=null;}}>
<span className="encounter-word" aria-hidden="true">{c.word}</span>
<div className="encounter-photo"><AnimatePresence mode="wait" initial={false}><Motion.img key={c.image} src={'/assets/ika/'+c.image} alt={c.alt} draggable="false" initial={{opacity:reduce?1:0,scale:reduce?1:1.035}} animate={{opacity:1,scale:1}} exit={{opacity:reduce?1:0}} transition={{duration:.3}}/></AnimatePresence><small>{c.note}</small></div>
<div className="encounter-copy" aria-live="polite"><span>0{step+1} / 04 · {c.label}</span><h1>{c.title}</h1><p>{c.copy}</p>{step===3?<a className="encounter-action" href="#inspect-vase">Look closer at VASE 1</a>:<button className="encounter-action" onClick={()=>change(step+1)}>Continue the journey</button>}</div>
</div>
<div className="encounter-controls"><nav aria-label="Exhibition chapters">{chapters.map((ch,i)=><button key={ch.label} aria-current={step===i?'step':undefined} onClick={()=>change(i)}><span>0{i+1}</span>{ch.label}<i/></button>)}</nav><div><button disabled={step===0} onClick={()=>change(step-1)}>Previous</button><span>Swipe or choose a chapter</span><a href="#inspect-vase">Skip to the work</a></div></div>
</section>}
