import {useState} from 'react';
import {AnimatePresence,motion as Motion,useReducedMotion} from 'framer-motion';
import {Link} from 'react-router-dom';
import './PotionHome.css';
const lenses=[
{name:'The material',image:'front.webp',title:'A towel. Cement. A second life.',text:'Ordinary materials become a sculptural surface for stories.'},
{name:'The memory',image:'paint-detail.webp',title:'Look closer. You might remember.',text:'Ali and Simbi return, painted into the surface of IKA.'},
{name:'The maker',image:'aje.webp',title:'A filmmaker, thinking in matter.',text:'Meet Anietie James Ekiko. A practice across film, painting and sculpture.'}];
export default function Home(){
const [active,setActive]=useState(0),reduced=useReducedMotion(),lens=lenses[active];
return <div className="potion-home">
<section className="potion-opening">
<div className="potion-edition"><span>INDEPENDENT ART & CULTURE</span><span>LOOK. FEEL. FALL IN.</span></div>
<h1>Art worth<br/><em>falling</em> for.<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 2v96M2 50h96M16 16l68 68M16 84l68-68"/></svg></h1>
<div className="potion-intro"><p>We find the stories, spaces and experiences that bring people closer to art.</p><a href="#encounter" className="potion-pill">Find your first encounter <span aria-hidden="true">●</span></a></div>
<div className="potion-canvas" id="encounter">
<div className="potion-label"><span>LUVPOTION PRESENTS</span><strong>IKA</strong><span>BY ANIETIE JAMES EKIKO<br/>& COLLABORATING ARTISTS</span></div>
<div className="potion-art"><AnimatePresence mode="wait"><Motion.img key={lens.image} src={'/assets/ika/'+lens.image} alt={lens.title} initial={{opacity:reduced?1:0,scale:reduced?1:1.04}} animate={{opacity:1,scale:1}} exit={{opacity:reduced?1:0}} transition={{duration:.25}}/></AnimatePresence><span>0{active+1} / IKA, VASE 1</span></div>
<span className="potion-sticker" aria-hidden="true">A NEW<br/>WAY TO<br/><i>feel art.</i></span>
<div className="potion-lens-copy" aria-live="polite"><span className="potion-micro">CHANGE YOUR PERSPECTIVE</span><h2>{lens.title}</h2><p>{lens.text}</p></div>
<div className="potion-lenses" role="group" aria-label="Explore IKA perspectives">{lenses.map((item,i)=><button key={item.name} aria-pressed={active===i} onClick={()=>setActive(i)}><span>0{i+1}</span>{item.name}</button>)}</div>
<Link to={active===2?'/artists':'/ika'} className="potion-enter">{active===2?'Meet the artist':'Enter the IKA story'}</Link>
</div></section>
<section className="potion-statement"><span className="potion-micro">THE IDEA BEHIND THE NAME</span><h2>A little curiosity.<br/>A deeper connection.<br/><em>That’s the potion.</em></h2><div><p>Art has a story. We give it a way to reach you. LUVPOTION works with artists to turn their projects into encounters worth your attention.</p><Link to="/about" className="potion-pill">Meet LUVPOTION <span aria-hidden="true">●</span></Link></div></section>
<section className="potion-index"><header><span className="potion-micro">CHOOSE HOW YOU GET CLOSER</span><h2>Follow the feeling.</h2></header><div className="potion-paths">
{[{url:'/exhibitions',img:'campaign.webp',tag:'01 / ENTER',title:<>Step into<br/>a story.</>,cta:'Explore the exhibitions',alt:'IKA campaign with model and sculptural vase'},{url:'/artists',img:'aje.webp',tag:'02 / MEET',title:<>Behind<br/>the work.</>,cta:'Discover the artists',alt:'Artist Anietie James Ekiko'},{url:'/drops',img:'rear.webp',tag:'03 / COLLECT',title:<>Live with<br/>what you love.</>,cta:'Browse the shop',alt:'Painted rear surface of IKA VASE 1'}].map(p=><Link key={p.url} to={p.url} className="potion-path"><img src={'/assets/ika/'+p.img} alt={p.alt} loading="lazy"/><span className="potion-path-number">{p.tag}</span><div><h3>{p.title}</h3><span>{p.cta}</span></div></Link>)}
</div></section>
<section className="potion-last"><span className="potion-micro">FROM FIRST GLANCE TO SOMETHING MORE</span><p>Stay<br/><i>curious.</i><span aria-hidden="true">✳</span></p><Link className="potion-pill" to="/ika">Discover the current project <span aria-hidden="true">●</span></Link></section>
</div>}
