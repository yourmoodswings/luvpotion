import {Link} from 'react-router-dom';
import Reveal from '@/components/Reveal';
export default function About(){
 return <div className="brand-about">
 <header><span className="ika-kicker">ABOUT LUVPOTION</span><h1>What do you<br/>remember?</h1>
 <p>Maybe it’s your mum’s wrapper. Maybe it’s the potter on a ₦20 note. LUVPOTION is a home for African art and the histories we carry around without knowing it.</p></header>
 <Reveal className="brand-purpose-block"><span className="ika-kicker">ROOTS / OUR LIBRARY</span>
 <h2>Start with<br/>a familiar thing.</h2>
 <p>Two friends wear the same fabric to show they belong together. Across a border, the very same print has a name about rivals. Who gave it those meanings?</p>
 <p>In ROOTS we trace stories like this through photographs, recordings and the people who lived them. Each story brings the evidence together so you can follow the trail yourself.</p>
 <Link className="ika-primary" to="/roots/ankara/">Read the Ankara story ↗</Link></Reveal>
 <section className="brand-method">{[
 ['/roots/listen/','01 / LISTEN','On the radio','Hear how a voice message could cross an ocean in 1979.'],
 ['/exhibitions/metavase','02 / VISIT','Inside IKA','See a towel take shape in cement and a schoolyard appear in paint.'],
 ['/drops','03 / COLLECT','In the shop','Look closely at the materials and check which pieces are available to request.']
 ].map(([to,label,title,copy])=><article key={to}><span>{label}</span><h2><Link to={to}>{title} ↗</Link></h2><p>{copy}</p></article>)}</section>
 <Reveal className="brand-purpose-block" id="artists"><span className="ika-kicker">ARTIST STUDIO</span><h2>Show your work.</h2>
 <p>Introduce yourself, upload up to ten works and write the story of your exhibition. Keep it private while you arrange the pieces. When you’re ready, preview the show and publish it from your studio.</p>
 <Link className="ika-primary" to="/studio">Open artist studio ↗</Link></Reveal></div>
}
