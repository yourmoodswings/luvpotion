export default function PowerPrint({id,ink,sun,bg,light}){
 if(id==='arthur')return <g fill={ink}>
 <path d="M100 280H515L460 352H165Z"/>
 <path d="M304 65V300M193 133V299M415 132V300" stroke={ink} strokeWidth="9"/>
 <path d="M296 86Q190 160 228 265H295ZM316 106Q366 140 396 258H316ZM185 147Q152 175 101 263H185ZM427 160L504 261H427Z"/>
 <path d="M208 326H435M236 341H412" stroke={sun} strokeWidth="3"/>
 {[0,1,2].map(i=><path key={i} d="M0 326Q75 278 150 326T300 326T450 326T600 326" transform={'translate(0 '+(i*18)+')'} stroke={i===0?light:bg} strokeWidth="9" fill="none"/>)}
 </g>
 if(id==='benin')return <g fill={ink}>
 {[115,434].map(x=><g key={x}><rect x={x} y="62" width="55" height="320"/>{Array.from({length:12},(_,j)=><path key={j} fill={sun} d={'M'+x+' '+(75+j*24)+'l55 -10v6l-55 10z'}/>)}</g>)}
 <path d="M83 67L298 16 518 67Z"/>
 <rect x="200" y="89" width="205" height="213" fill={bg} stroke={ink} strokeWidth="8"/>
 <path d="M220 108H386V281H220Z" stroke={sun} strokeWidth="3" fill="none" strokeDasharray="8 7"/>
 <path d="M270 156l30-28 32 28-19 16 22 26-35 42-35-42 23-26z" fill={sun}/>
 <path d="M200 296l200-91v106l-200 13z"/>
 <path d="M181 348H420" stroke={sun} strokeWidth="7"/>
 </g>
 if(id==='oloko')return <g fill={ink}>
 <path d="M95 240Q129 174 248 193L329 201 396 101 432 107 458 164 431 182 405 168 367 247 333 276 324 360 295 360 284 276 192 263 150 287 139 360 109 360 111 265 73 188Z"/>
 <path d="M407 120Q385 69 317 57Q394 53 425 117M406 125L331 129Q328 98 406 110M435 163L419 211 405 162"/>
 <circle cx="418" cy="137" r="5" fill={light}/>
 <path d="M338 178l45 24" stroke={light} strokeWidth="6"/>
 {[0,1,2,3].map(j=><path key={j} d={'M'+(166+22*j)+' 103l-7 50'} stroke={bg} strokeWidth="8"/>)}
 <path d="M137 144L255 111" stroke={bg} strokeWidth="7"/>
 </g>
 return null
}
