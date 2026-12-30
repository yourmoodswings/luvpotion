import {usePublished} from './Publisher'
import {CommunityShows} from './Members';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useContent} from '@/contexts/ContentContext';
import {portfolioProjects} from '@/data/portfolios';
import ExhibitionCards from '@/components/ExhibitionCards';
export default function Exhibitions(){
 const content=useContent(),rows=usePublished('exhibitions'),base=portfolioProjects(content),projects=!rows?.length?base:[...base.filter(p=>!rows.some(r=>r.slug===p.slug)),...rows.filter(r=>r.content).map(({slug,content:c})=>{const p=base.find(x=>x.slug===slug);return {...p,slug,name:c.title||p?.name,hero:c.cover||p?.hero,medium:c.medium||p?.medium,description:c.text||p?.description}})],[medium,setMedium]=useState('All');
 const media=['All',...new Set(projects.map(p=>p.medium).filter(Boolean))];
 const visible=projects.filter(p=>medium==='All'||p.medium===medium);
 return <div className="exhibition-index"><header className="season-title"><h1>Exhibitions</h1><Link to="/studio">Launch an exhibition ↗</Link></header>{media.length>2&&<div className="project-index-toolbar"><div role="group" aria-label="Filter exhibitions by medium">{media.map(m=><button key={m} onClick={()=>setMedium(m)} aria-pressed={medium===m}>{m}</button>)}</div><span aria-live="polite">{visible.length} {visible.length===1?'exhibition':'exhibitions'}</span></div>}<section className="exhibition-index-projects" aria-label="Exhibitions"><ExhibitionCards projects={visible}/>{!visible.length&&<p>No exhibitions in this medium yet.</p>}</section><CommunityShows/><nav className="next-visit"><Link to="/artists">Meet the artists ↗</Link><Link to="/drops">Shop the work ↗</Link></nav></div>;
}
