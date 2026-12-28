// Keep a single accessible name while the visible letters move independently.
export function Title({lines,sub=false}){
 const Tag=sub?'h2':'h1'
 let index=0
 return <Tag className="typeTitle" aria-label={lines.join(' ')}>
  {lines.map((line,row)=><span key={line} className="typeRow" aria-hidden="true">
   {line.split(' ').map((word,j,words)=><span key={j}>{j>0?' ':''}<span className="typeWord">
    {Array.from(word).map(c=>{
     const i=index++
     return <span className="glyph" key={i} style={{'--i':i}}><span>{c}</span></span>
    })}
    {!sub&&row===lines.length-1&&j===words.length-1&&<em className="glyph" style={{'--i':index}}>.</em>}
   </span></span>)}
  </span>)}
 </Tag>
}

export function Roll({text}){
 return <span className="roll"><span data-label={text}>{text}</span></span>
}
