import React from 'react'
export default function Svg({accessible,...props}){return <svg {...props} aria-hidden={accessible===false}/>}
export const Path='path',Defs='defs',Circle='circle',ClipPath='clipPath'
export function Image({href,...props}){return <image href={href.uri||href} {...props}/>}
