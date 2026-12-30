import {useEffect,useState} from 'react'
import './install.css'

const apk = 'https://github.com/yourmoodswings/luvpotion/releases/download/android-v1.0.0/LUVPOTION-1.0.0.apk'

export default function Install(){
 const [installed,setInstalled]=useState(()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone)
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const [ready,setReady]=useState(Boolean(window.potionInstall))
 useEffect(()=>{
  const done=()=>setInstalled(true), available=()=>setReady(true)
  window.addEventListener('appinstalled',done)
  window.addEventListener('potion-ready',available)
  return ()=>{
   window.removeEventListener('appinstalled',done)
   window.removeEventListener('potion-ready',available)
  }
 },[])
 if(installed)return <a className="get-download" href="/app/mobile/">Open LUVPOTION →</a>
 async function install(){
  const prompt=window.potionInstall
  if(!prompt)return
  window.potionInstall=null
  setReady(false)
  try{await prompt.prompt()}catch{window.alert('Open your browser menu and choose Install app or Add to Home Screen.')}
 }
 return <section className="get-app" aria-labelledby="get-title">
  <div className="get-art">
   <div>
    <small><img src="/potion-180.png" alt="" width="38" height="38"/> LUVPOTION / MOBILE</small>
    <h2 id="get-title">Carry the gallery<br/>in your pocket.</h2>
    <p>Meet African artists, collect their work and take the stories behind it with you.</p>
   </div>
   <img src="/app-table.webp" alt="Nigerian leaders gathered around a table in Heads of State" />
  </div>
  <div className="get-actions">
   <section className="get-android">
    <h3>Android</h3>
    <a href={apk} className="get-download" download="LUVPOTION-1.0.0.apk">Download APK <span aria-hidden="true">↓</span></a>
    <details><summary>Version 1.0.0 · 96.7 MB · Install help</summary>
     <p>On Android 7 or newer, open the APK from Downloads and tap Install. If Android asks for permission, allow this source only for this installation, then turn it off.</p>
     <small>SHA-256</small><code>34fb64ef49627d10445866eb66d64881f4052475222a25e08f176afac82e153f</code>
    </details>
   </section>
   <section className="get-ios" style={{order:ios?-1:0}}>
    <h3>iPhone &amp; iPad</h3>
    <ol>
     <li>Open this page in <strong>Safari</strong>.</li>
     <li>Tap <svg width="18" height="20" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 14V2m-4 4 4-4 4 4M6 9H3v11h14V9h-3"/></svg> <strong>Share</strong> and choose <strong>Add to Home Screen</strong>.</li>
     <li>Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li>
    </ol>
   </section>
   {ready&&<button onClick={install}>Install web app</button>}
   <a className="get-skip" href="/app/mobile/">Open the app in your browser →</a>
  </div>
 </section>
}
