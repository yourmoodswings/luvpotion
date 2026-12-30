import {lazy,Suspense} from 'react';
const PowerRoom=lazy(()=>import('./pages/PowerRoom'));
const About=lazy(()=>import('./pages/About'));
const IkaStory=lazy(()=>import('./pages/IkaStory'));
const Courtyard=lazy(()=>import('./pages/Courtyard'));

const Admin=lazy(()=>sharedRequired?import('./admin/Admin'):import('./admin/CloudAdmin'));
import {ContentProvider,useContent} from './contexts/ContentContext';
import {useLocation} from 'react-router-dom';
const ManagedExhibition=lazy(()=>import('./pages/ManagedExhibition'));
import { Routes, Route, Navigate } from 'react-router-dom';
import SiteLayout from '@/components/SiteLayout';
import {sharedRequired} from './lib/sharedApi';
const Members=lazy(()=>import('./pages/Members'));
const Home=lazy(()=>import('./pages/Home'));
const Artists=lazy(()=>import('./pages/Artists'));
const ArtistProfile=lazy(()=>import('./pages/Artists').then(m=>({default:m.ArtistProfile})));
const Pocket=lazy(()=>import('./pages/Pocket'));
const ArtistStudio=lazy(()=>import('./pages/ArtistStudio'));
const MediaStudio=lazy(()=>import('./pages/MediaStudio'));
const Metavase=lazy(()=>import('./pages/Metavase'));
const Studio=lazy(()=>import('./pages/Studio'));
const Auction=lazy(()=>import('./pages/Auction'));
const Drops=lazy(()=>import('./pages/Drops'));

const Exhibitions=lazy(()=>import('./pages/Exhibitions'));
const Product=lazy(()=>import('./pages/Product'));
const Cart=lazy(()=>import('./pages/Cart'));
const CheckoutRedirect=lazy(()=>sharedRequired?import('./pages/CheckoutRedirect'):import('./pages/RequestCheckout'));
const RequestPage=lazy(()=>import('./pages/Requests'));
const Account=lazy(()=>import('./pages/Account'));
const OrderDetails=lazy(()=>import('./pages/OrderDetails'));
import { StatePanel } from '@/components/PageParts';
import './pages/Home.css';
import './world.css';
import './experience.css';
import './mobile-app.css';
import './portfolio.css';
import {usePublished} from './pages/Publisher'
function Exhibition({slug,children}){const content=useContent(),rows=usePublished('exhibitions');return rows?.some(r=>r.slug===slug&&!r.content)||content&&!content.exhibitions.some(e=>e.slug===slug)?<StatePanel title="Exhibition unavailable">This exhibition is not currently published.</StatePanel>:children;}
const Roots=lazy(()=>import('./roots/Roots'));
function PublicApp() { return <SiteLayout><Suspense fallback={<p role="status" style={{padding:"12vh 6vw"}}>Opening LUVPOTION…</p>}><Routes><Route path="/app" element={<Pocket/>}/><Route path="/roots/:id?" element={<Roots/>}/><Route path="/" element={<Home />} /><Route path="/about" element={<About/>}/><Route path="/ika" element={<IkaStory/>}/><Route path="/discover" element={<Navigate to="/exhibitions/metavase" replace />} /><Route path="/auctions" element={<Auction />} /><Route path="/drops" element={<Drops />} /><Route path="/drops/:slug" element={<Product />} /><Route path="/exhibitions" element={<Exhibitions />} /><Route path="/exhibitions/:slug" element={<ManagedExhibition />} /><Route path="/exhibitions/metavase/courtyard" element={<Exhibition slug="metavase"><Courtyard/></Exhibition>}/><Route path="/exhibitions/metavase" element={<Exhibition slug="metavase"><Metavase /></Exhibition>} /><Route path="/artists" element={<Members page="artists"/>} /><Route path="/artists/the-maker" element={<Artists/>}/><Route path="/artists/the-maker/practice" element={<Artists/>}/><Route path="/artists/:id" element={<ArtistProfile />} />{import.meta.env.DEV && <Route path="/studio/artists" element={<ArtistStudio />} />}{import.meta.env.DEV && <Route path="/studio/media" element={<MediaStudio />} />}<Route path="/exhibitions/heads-of-state" element={<PowerRoom/>} /><Route path="/cart" element={<Cart />} /><Route path="/checkout" element={<CheckoutRedirect />} /><Route path="/account" element={<Members page="account"/>}/>
 {<>
 <Route path="/account/profile" element={<Members page="profile"/>}/>
 <Route path="/account/shelf" element={<Members page="shelf"/>}/>
 {!sharedRequired&&<><Route path="/account/requests" element={<RequestPage/>}/><Route path="/account/order-desk" element={<RequestPage staff/>}/></>}
 <Route path="/account/orders" element={<Account/>}/>
 <Route path="/join" element={<Members page="join"/>}/>
 <Route path="/studio" element={<Members page="studio"/>}/>
 <Route path="/studio/show/:id?" element={<Members page="edit"/>}/>
 <Route path="/artists/profile/:id" element={<Members page="artist"/>}/>
 <Route path="/exhibitions/view/:id" element={<Members page="show"/>}/>
 </>}<Route path="/orders/:id" element={<OrderDetails />} /><Route path="*" element={<StatePanel title="A little off the beaten path.">This page isn’t in our archive. Continue exploring below.</StatePanel>} /></Routes></Suspense></SiteLayout>; }

export default function App(){const location=useLocation();return ['/admin','/admin/'].includes(location.pathname)?<Suspense fallback={<p>Opening admin…</p>}><Admin/></Suspense>:<ContentProvider><PublicApp/></ContentProvider>;}



import './ika-launch.css';

import './app-experience.css';

import './document-identity.css';

import './brand-platform.css';

import './deeper-experience.css';

import './shop-gallery.css';
