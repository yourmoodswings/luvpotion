import {useContext} from 'react'
import {SiteSettings} from './Publisher'
import {useContent} from '@/contexts/ContentContext';
import IkaWordmark from '@/components/IkaWordmark';
import {brandText} from '@/lib/brandText';
import {useState} from 'react';
import {AnimatePresence,motion as Motion,useReducedMotion} from 'framer-motion';
import {Link} from 'react-router-dom';
import './PotionHome.css';
import './StudioSweep.css';
const lenses=[
{name:'The material',image:'front.webp',title:'A towel. Cement. A second life.',text:'Ordinary materials become a sculptural surface for stories.'},
{name:'The memory',image:'paint-detail.webp',title:'Look closer. You might remember.',text:'Ali and Simbi return, painted into the surface of IKA.'},
{name:'The maker',image:'aje.webp',title:'A filmmaker, thinking in matter.',text:'Meet Anietie James Ekiko. A practice across film, painting and sculpture.'}];
export default function Home(){
const content=useContent(),config=useContext(SiteSettings)
const targets={gallery:['/exhibitions','Explore the gallery'],exhibition:['/exhibitions/metavase','Enter the exhibition'],story:['/ika','Discover the story'],artists:['/artists','Meet the artists'],shop:['/drops','Visit the shop'],auctions:['/auctions','Explore auctions']}
const [url,action]=targets[content?.controls?.values.destination]||targets.exhibition
const [active,setActive]=useState(0),reduced=useReducedMotion(),lens=active?lenses[active]:{...lenses[0],title:config.homepageTitle||lenses[0].title,text:config.homepageText||lenses[0].text};
return <div className="potion-home">
<section className="studio-sweep">
 <div className="sweep-copy"><span>Independent art &amp; culture</span>
 <h1>Art worth<br/><em>falling</em> for.</h1>
 <p>Discover African history through art. Meet the artists and explore their exhibitions.</p>
 {<Link to="/studio">Artist studio ↗</Link>}
 <Link to={url}>{action}</Link> <Link className="sweep-roots" to="/roots/">Explore ROOTS ↗</Link></div>
 <Link className="sweep-piece" to="/ika" aria-label="Discover IKA Vase 1">
 <Motion.img initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:.65}} srcSet="/pocket-ika.webp 450w, /assets/ika/front-cutout-v1.png 1300w" sizes="(max-width: 600px) 46vw, 55vw" src="/assets/ika/front-cutout-v1.png" fetchPriority="high" alt="IKA Vase 1, painted with a Nigerian school scene"/>
 </Link>
 <div className="sweep-signature"><IkaWordmark/> <span>Vase 1<br/>Anietie James Ekiko</span></div>
</section>
<Link className="pocket-banner" to="/app"><b>LUVPOTION on your phone</b><span>Get the app ↗</span></Link><section className="roots-front" aria-label="Featured ROOTS story">
<Link to="/roots/ankara/" className="roots-lead">
<img src="/roots/ankara-horse.webp" alt="Jumping Horse wax print" />
<div><small>ROOTS · NIGERIA & CÔTE D’IVOIRE</small><strong>One Ankara print, two meanings. Who’s the rival?</strong><span>Explore the story ↗</span></div>
</Link>
<Link to="/roots/" className="roots-all">Explore all ROOTS stories <span aria-hidden="true">→</span></Link>
</section>
<section className="home-perspective" id="encounter"><div className="home-lens">
<AnimatePresence mode="wait"><Motion.img key={lens.image} src={'/assets/ika/'+lens.image} alt={lens.name} loading="lazy" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced?0:.18}}/></AnimatePresence></div><div><div className="potion-lens-copy" aria-live="polite"><span className="potion-micro">CHANGE YOUR PERSPECTIVE</span><h2>{brandText(lens.title)}</h2><p>{brandText(lens.text)}</p></div>
<div className="potion-lenses" role="group" aria-label="Explore IKA perspectives">{lenses.map((item,i)=><button key={item.name} aria-pressed={active===i} onClick={()=>setActive(i)}><span>0{i+1}</span>{brandText(item.name)}</button>)}</div>
<Link to={active===2?'/artists/the-maker':'/ika'} className="potion-enter">{brandText(active===2?'Meet the artist':'Enter the IKA story')}</Link>
</div></section>
<section className="potion-statement"><span className="potion-micro">THE IDEA BEHIND THE NAME</span><h2>A little curiosity.<br/>A deeper connection.<br/><em>That’s the potion.</em></h2><div><p>Art has a story. We give it a way to reach you. LUVPOTION works with artists to turn their projects into encounters worth your attention.</p><Link to="/about" className="potion-pill">Meet LUVPOTION <span aria-hidden="true">●</span></Link></div></section>
<section className="potion-index"><header><span className="potion-micro">CHOOSE HOW YOU GET CLOSER</span><h2>Follow the feeling.</h2></header><div className="potion-paths">
{[{url:'/exhibitions',img:'campaign.webp',tag:'01 / ENTER',title:<>Step into<br/>a story.</>,cta:'Explore the exhibitions',alt:'IKA campaign with model and sculptural vase'},{url:'/artists',img:'aje.webp',tag:'02 / MEET',title:<>Behind<br/>the work.</>,cta:'Discover the artists',alt:'Artist Anietie James Ekiko'},{url:'/drops',img:'rear.webp',tag:'03 / COLLECT',title:<>Live with<br/>what you love.</>,cta:'Browse the shop',alt:'Painted rear surface of IKA VASE 1'}].map(p=><Link key={p.url} to={p.url} className="potion-path"><img src={'/assets/ika/'+p.img} alt={p.alt} loading="lazy"/><span className="potion-path-number">{p.tag}</span><div><h3>{brandText(p.title)}</h3><span>{p.cta}</span></div></Link>)}
</div></section>
<section className="potion-last"><span className="potion-micro">FROM FIRST GLANCE TO SOMETHING MORE</span><p>Stay<br/><i>curious.</i><span aria-hidden="true">✳</span></p><Link className="potion-pill" to="/ika">Discover the current project <span aria-hidden="true">●</span></Link></section>
</div>}

