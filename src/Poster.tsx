// Три оригинальные афиши. Одинаковая сетка печати, разные палитры.
export function Poster({art:i}:{art:number}){
  const sky=['#e74622','#0c7893','#24224c'][i]
  const ink=['#331d25','#062d45','#13152b'][i]
  return <svg className="poster" aria-hidden="true" viewBox="0 0 360 370">
    <defs>
      <linearGradient id={'sky'+i} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset="1" stopColor={['#ffba66','#94e6cd','#fb7367'][i]}/>
      </linearGradient>
      <filter id={'grain'+i}><feTurbulence baseFrequency=".58" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <path fill={'url(#sky'+i+')'} d="M0 0H360V370H0Z"/>
    {Array.from({length:80},(_,n)=><circle key={n} cx={n*137%360} cy={n*n*17%240} r={n%4===1?1:.45} fill="#fff9dc"/>)}
    {i===0?<g>
      <circle cx="174" cy="164" r="117" fill="#ffe492"/>
      <path d="M0 195L90 146 129 182 223 114 272 168 298 152 360 206V370H0" fill="#ef7037"/>
      <path d="M0 138L71 182 100 179 159 231 252 176 277 187 360 127V370H0" fill="#bd3524"/>
      <path d="M0 183L72 207 128 258 187 270 281 222 306 216 360 182V370H0" fill="#762331"/>
      <path d="M0 233Q165 328 360 246V370H0" fill={ink}/>
      <path d="M195 272Q122 277 182 290T154 319Q91 332 68 370H223Q203 345 232 323T187 290Q140 279 195 272" fill="#ffa15b"/>
      <path d="M20 98L230 24 29 98" fill="#fff6ce"/>
      <g transform="translate(165 337)"><path d="M-19 0L-15 -15H15L19 0V10H-19Z" fill="#bf3320" stroke={ink} strokeWidth="3"/><path d="M-12 -12H12L14 -5H-14" fill={ink}/><path stroke="#ffda80" strokeWidth="4" d="M-16 3h8m16 0h8"/></g>
    </g>:i===1?<g>
      <circle cx="238" cy="109" r="73" fill="#ffedba"/>
      {[0,1,2,3,4].map(n=><path key={n} transform={'translate('+ (46+n*28)+' '+(110-n%3*18)+')'} d="M0 0q7 -3 11 4q3 -8 12 -8" fill="none" stroke={ink} strokeWidth="2"/>)}
      <path d="M0 214Q92 179 180 219T360 206V370H0" fill="#258c99"/>
      <path fill={ink} d="M-10 253Q39 169 138 165Q234 163 285 232Q246 199 207 209Q226 232 215 272Q198 227 161 226Q79 216 -10 323Z"/>
      <path d="M28 250Q95 184 181 212Q91 197 28 269" fill="#79d2bd"/>
      <circle cx="132" cy="196" r="3" fill="#fff3c7"/>
      {[0,1,2,3,4,5].map(n=><g key={n} transform={'translate('+(-n%2*90)+' '+(243+n*25)+')'}>
        <path d="M0 0q50 -32 112 0t112 0t112 0t130 0v90H0" fill={n%2?'#07516b':'#093953'} stroke="#72cdbd" strokeWidth="3"/>
      </g>)}
    </g>:<g>
      <circle cx="102" cy="135" r="74" fill="#ffc481"/>
      <path d="M0 187L74 164 157 208 278 148 360 160V370H0" fill="#673761"/>
      <path d="M0 228L109 207 182 228 360 171V370H0" fill={ink}/>
      <path d="M90 270L222 370H360L129 264" fill="#be4550"/>
      <path d="M83 264Q83 222 122 213L360 100V295L123 281Q83 283 83 264" fill="#121527" stroke="#ec685b" strokeWidth="4"/>
      {Array.from({length:9},(_,n)=><path key={n} d={'M'+(149+n*24)+' '+(218-n*10)+'l16 -6v'+(25+n*5)+'l-16 4Z'} fill="#ffba73"/>)}
      <path d="M94 252L0 279V337L124 254" fill="#ffcc86" opacity=".6"/>
      <circle cx="110" cy="253" r="13" fill="#fff5b1"/>
      <path stroke="#f38564" strokeWidth="3" d="M0 29L355 83M0 70L355 83M44 0V228M18 22H72M103 280L300 370M134 283L360 339"/>
    </g>}
    <path d="M0 0H360V370H0Z" filter={'url(#grain'+i+')'} opacity=".19" style={{mixBlendMode:'overlay'}}/>
  </svg>
}
