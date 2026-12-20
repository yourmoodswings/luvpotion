import PowerPrint from './PowerPrint'
const colors={
 arthur:['#274652','#f2b965','#101b24','#f6efe2'],
 benin:['#ad4522','#efb457','#38211c','#fff0d6'],
 oloko:['#234d40','#ffcf82','#171f1c','#fff4db'],
 linkup:['#913626','#fac366','#202b29','#fff1cf'],
 school:['#c38a40','#f8dfac','#1f4137','#fff3d4'],
 ife:['#b13719','#ffd572','#1a251f','#ffedd0'],
 daura:['#1f4341','#c4dea1','#102628','#ef8748'],
 kwali:['#efb653','#fce4ac','#371e20','#ad3728'],
 tiv:['#292137','#ff9858','#171422','#f5d59c'],
 ijele:['#be4126','#ffce75','#182c27','#ffeed6'],
 kano:['#543354','#edb580','#191e28','#f07450'],
 jazz:['#184a48','#ffb64c','#122224','#ffedd4']
}
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i))
export default function Print({id}) {
 if(id==='ghana-must-go')return <img className="rt-print" alt="" src="/roots/share/ghana-must-go-link.jpg"/>
 const [bg,sun,ink,light]=colors[id]
 return <svg aria-hidden="true" viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" style={{background:bg}} className="rt-print">
 <circle cx="302" cy="222" r="183" fill={sun}/>
 <g stroke={sun} fill="none">{repeat(4,i=><circle key={i} cx="302" cy="222" r={190+9*i} strokeDasharray={i===2?'3 7':''} />)}</g>
 <path d="M0 330 Q150 284 310 345 T600 307 V440 H0Z" fill={ink}/>
 <g stroke={sun} strokeWidth="2" fill="none">{repeat(7,i=><path key={i} transform={'translate(0 '+i*13+')'} d="M-5 346 Q150 300 310 361 T608 323"/>)}</g>
 <PowerPrint {...{id,ink,sun,bg,light}}/>
 {id==='linkup'&&<g transform="rotate(-9 300 220)" fill={ink}>
 <rect x="95" y="94" width="410" height="254" rx="20"/>
 <rect x="114" y="114" width="372" height="165" rx="15" fill={light}/>
 <path d="M114 144H486V178H114Z" fill={bg}/>
 <rect x="146" y="163" width="308" height="91" rx="45"/>
 <path d="M252 196H348V222H252Z" fill={sun}/>
 {[195,405].map(x=><circle key={x} cx={x} cy="209" r="24" stroke={light} strokeWidth="13" strokeDasharray="17 8"/>)}
 <path d="M160 344L180 291H420L440 344Z" fill={bg}/>
 <circle cx="205" cy="324" r="10"/><circle cx="395" cy="324" r="10"/></g>}
 {id==='school'&&<g>
 <path d="M64 64H536V289H64Z" fill={ink} stroke={light} strokeWidth="10"/>
 <g stroke={light} strokeWidth="5" fill="none"><path d="M106 113h47m-38 54 9-33 23 33m-27-13h17m30-21h63m-62 18h84m-84 17h40M108 209h147m-147 21h103"/>
 <path d="M350 135C358 77 465 87 440 146Q434 164 397 177L396 212" strokeWidth="13"/><circle cx="395" cy="239" r="5"/></g>
 <path d="M95 320L156 269H450L510 320Z" fill={bg} stroke={ink} strokeWidth="7"/>
 <path d="M95 320H510V350H95ZM116 341H141V431H116ZM460 341H485V431H460Z" fill={ink}/>
 <path d="M197 299L228 248Q260 239 302 257Q345 237 378 249L413 299Q344 287 302 313Q250 285 197 299Z" stroke={ink} strokeWidth="5" fill={light}/>
 <path d="M302 257V311" stroke={ink} strokeWidth="3"/></g>}
 {id==='ife'&&<g fill={ink}>
 <path d="M278 353l12-72 21-1-21 73 42 10-57-3-32 9zM355 302l32 47-30 23 17-25-42-41z"/>
 <path d="M78 105Q154 144 240 164Q346 181 355 119C368 40 475 60 460 134L514 161 450 157C402 241 459 305 331 313Q242 309 199 224L101 260 164 206 43 191 159 174Z"/>
 <circle cx="423" cy="108" r="11" fill={sun}/><circle cx="424" cy="109" r="5"/>
 <path d="M215 204Q276 269 370 190Q344 329 215 204Z" fill={bg}/>
 {repeat(6,i=><path key={i} transform={'translate('+i*8+' '+i*8+')'} stroke={sun} strokeWidth="3" fill="none" d="M183 181Q248 225 313 197"/>)}
 {repeat(9,i=><circle key={i} cx={185-i*10} cy={359-i*4+Math.sin(i)*12} r={8-i*.7} fill={light}/>)}</g>}
 {id==='kwali'&&<g><path d="M220 78H380Q335 134 414 175C525 239 423 393 302 393S79 239 190 175Q268 134 220 78Z" fill={light} stroke={ink} strokeWidth="9"/><ellipse cx="300" cy="77" rx="85" ry="17" fill={ink}/>
 {repeat(7,i=><path key={i} d={'M'+(168+Math.abs(3-i)*8)+' '+(192+i*19)+' q'+(132-Math.abs(3-i)*8)+' 52 '+(264-Math.abs(3-i)*16)+' 0'} stroke={ink} strokeWidth={i%3?3:9} fill="none"/>)}
 <path d="M191 222l33 50 42-29 34 46 34-46 42 29 33-50" stroke={sun} strokeWidth="8" fill="none"/></g>}
 {id==='daura'&&<g><path d="M115 241h368v112q-181 60-368 0Z" fill={bg} stroke={ink} strokeWidth="9"/>
 {repeat(4,i=><path key={i} d={'M115 '+(250+i*30)+'q184 58 368 0'} fill="none" stroke={ink} strokeWidth="5"/>)}
 <ellipse cx="300" cy="231" rx="185" ry="49" stroke={ink} strokeWidth="15" fill={light}/><ellipse cx="300" cy="236" rx="161" ry="31" fill={ink}/>
 <path d="M272 235C140 55 445 70 371 195S327 260 291 234Q348 80 249 101C98 138 128 53 248 60C523 34 433 242 373 247Z" fill={ink}/>
 <circle cx="186" cy="81" r="7" fill={light}/></g>}
 {id==='jazz'&&<g><circle cx="290" cy="230" r="165" fill={ink}/>{repeat(17,i=><circle key={i} cx="290" cy="230" r={69+i*5.5} stroke={bg} strokeWidth="2" fill="none"/>)}<circle cx="290" cy="230" r="63" fill={sun}/><circle cx="290" cy="230" r="9"/><path d="M485 104L466 260 395 334" stroke={light} fill="none" strokeWidth="11"/><circle cx="485" cy="104" r="27" fill={ink}/><path d="M366 327l39-38 29 25-40 42z" fill={light}/></g>}
 {id==='ijele'&&<g>{repeat(15,i=><path key={i} d={'M300 57L'+(132+i*22)+' 294l'+(i-7)*6+' 83 41-13Z'} fill={[bg,ink,light][i%3]}/>)}<path d="M135 264Q300 336 471 264" stroke={ink} strokeWidth="22" fill="none"/>{repeat(11,i=><circle key={i} cx={161+i*28} cy={202-Math.sin(i*.314)*96} r="12" fill={ink}/>)}</g>}
 {id==='tiv'&&<g stroke={ink}><path d="M126 93L481 55" strokeWidth="15"/><path d="M145 90L169 220M316 70L308 122M445 60L443 171" strokeWidth="3"/><circle cx="308" cy="155" r="44" fill={ink}/><path d="M303 210L297 297M169 220L230 257 306 207 372 228 443 171M221 358L297 296 353 337 410 301" fill="none" strokeWidth="29" strokeLinecap="round"/>{[[297,296],[303,210],[230,257],[372,228],[353,337]].map(([x,y])=><circle key={x} cx={x} cy={y} r="9" fill={light}/>)}</g>}
 {id==='kano'&&<g><path d="M150 380L244 192 207 91 286 131 304 54 337 118Q436 138 467 357L495 393H269L322 242 182 306 131 266 239 156" fill={ink}/><path d="M232 158L318 243M187 207L234 278M333 132Q395 207 418 349" stroke={light} strokeWidth="15" fill="none"/><circle cx="265" cy="187" r="9" fill={sun}/>{repeat(6,i=><circle key={i} cx={354+i*12} cy={163+i*28} r="9" fill={sun}/>)}</g>}
 </svg>
}
