import type { Part, Power } from './parts';

function Tail({ part }: { part: Part | undefined }) {
  if (part === 'rotor') return <g>
    <path d="M108 148Q60 142 47 106" fill="none" strokeWidth="15" className="qa-body-stroke" />
    <g className="qa-rotor">
      <path d="M47 106C52 73 79 74 66 90L47 106C17 114 11 92 31 96Z" className="qa-sun" />
      <circle cx="47" cy="106" r="8" className="qa-accent" />
    </g>
  </g>;
  if (part === 'drum') return <g>
    <path d="M106 145Q64 157 47 128" fill="none" strokeWidth="13" className="qa-body-stroke" />
    <g transform="rotate(-16 48 123)">
      <path d="M21 112H72L67 143Q47 158 26 143Z" className="qa-accent" />
      <path d="M28 117L38 145L47 118L59 145L67 117" fill="none" className="qa-sun-stroke" />
      <ellipse cx="46" cy="112" rx="26" ry="12" className="qa-cream" />
    </g>
  </g>;
  if (part === 'rocket') return <g>
    <path d="M105 153L77 158" fill="none" strokeWidth="15" className="qa-body-stroke" />
    <path d="M28 143Q46 121 76 129Q89 135 98 150Q88 166 75 174Q45 173 28 154Z" className="qa-accent" />
    <path d="M45 134L39 117Q59 117 68 129M45 164L39 181Q59 181 68 173" className="qa-sun" />
    <circle cx="71" cy="151" r="11" className="qa-sky" />
    <path className="qa-rocket-flame qa-sun" d="M30 143Q12 138 3 150Q14 162 31 156Z" />
  </g>;
  return <path d="M102 154Q67 157 54 135Q50 122 60 118" fill="none" strokeWidth="11" className="qa-body-stroke" />;
}

function Feet({ part }: { part: Part | undefined }) {
  if (part === 'kangaroo') return <g>
    <path d="M145 169Q124 198 127 220L158 220Q175 230 157 236H108Q99 234 104 222L116 176Z" className="qa-body" />
    <path d="M206 170Q188 202 193 225H222Q240 235 220 241H175Q160 239 168 222L176 180Z" className="qa-body" />
    <path d="M118 228h25m44 5h24" className="qa-detail" />
  </g>;
  if (part === 'skates') return <g>
    <path d="M122 171L119 208H144L149 177M179 174L178 214H207L211 174" className="qa-body" />
    <path d="M114 199H142L144 210L161 216Q169 227 155 229H110ZM174 205H206L209 215L227 222Q235 233 220 235H172Z" className="qa-accent" />
    <path d="M123 208h14m-14 7h15m46 0h15m-15 7h15" className="qa-cream-stroke" />
    <g className="qa-sun"><circle r="9" cx="118" cy="233" /><circle r="9" cx="148" cy="233" /><circle r="9" cx="181" cy="240" /><circle r="9" cx="216" cy="240" /></g>
  </g>;
  if (part === 'springs') return <g>
    <path d="M130 182l-14 9 29 10-29 11 29 10-14 9m62-49-14 9 29 10-29 11 29 10-14 13" fill="none" strokeWidth="7" className="qa-dark-stroke" />
    <ellipse cx="130" cy="235" rx="25" ry="10" className="qa-sun" /><ellipse cx="196" cy="240" rx="29" ry="11" className="qa-sun" />
  </g>;
  return <g className="qa-body"><ellipse cx="124" cy="207" rx="21" ry="24" /><ellipse cx="188" cy="212" rx="25" ry="24" /></g>;
}

function Face({ part }: { part: Part | undefined }) {
  if (part === 'trunk') return <g>
    <ellipse cx="184" cy="102" rx="31" ry="38" className="qa-body" transform="rotate(-23 184 102)" />
    <ellipse cx="184" cy="102" rx="20" ry="26" className="qa-accent" transform="rotate(-23 184 102)" />
    <path d="M241 126Q259 162 286 146Q303 135 298 110Q299 97 310 96Q323 96 320 112Q319 151 289 163Q257 177 234 148Z" className="qa-body" />
    <path d="M295 123q12 4 21 0m-26 13q10 6 19 3" className="qa-detail" />
    <ellipse cx="309" cy="103" rx="7" ry="4" className="qa-accent" />
  </g>;
  if (part === 'croc') return <g>
    <path d="M230 104Q242 97 269 101L306 96Q329 104 327 123Q326 148 298 153L246 152Q226 149 224 135Z" className="qa-croc" />
    <path d="M247 131Q280 144 319 126" className="qa-detail" />
    <path d="M270 137l8 13 7-11m10-4 9 9 4-13" className="qa-cream" />
    <circle cx="306" cy="112" r="3" className="qa-dark" /><circle cx="318" cy="110" r="3" className="qa-dark" />
  </g>;
  if (part === 'bubbles') return <g>
    <ellipse cx="264" cy="119" rx="23" ry="17" className="qa-accent" />
    <ellipse cx="271" cy="115" rx="9" ry="5" className="qa-cream" />
    <path d="M241 138q10 14 25 0" className="qa-detail" />
    <circle cx="303" cy="108" r="13" className="qa-sky" /><circle cx="323" cy="89" r="7" className="qa-sky" />
  </g>;
  return <path d="M233 128q11 13 23 0" className="qa-detail" />;
}

export function Creature({ face, feet, tail, hue, power }: {
  face?: Part; feet?: Part; tail?: Part; hue: number; power?: Power;
}) {
  return <svg className="qa-creature" viewBox="0 0 340 265" preserveAspectRatio="xMidYMax meet" data-hue={hue} data-power={power} aria-hidden="true">
    <ellipse className="qa-shadow" cx="166" cy="248" rx="110" ry="11" />
    <g className="qa-creature-move">
      <Tail part={tail} />
      <Feet part={feet} />
      <path d="M97 146Q103 115 147 114Q185 106 207 129Q226 148 223 171Q219 200 162 207Q111 209 95 185Q87 165 97 146Z" className="qa-body" />
      <ellipse cx="161" cy="167" rx="44" ry="26" className="qa-belly" transform="rotate(-9 161 167)" />
      <path d="M137 149q-17 9-17 23m15-16q-10 7-9 13" className="qa-detail qa-body-stroke" />
      <path d="M178 68L176 40Q196 38 203 60L214 35Q232 46 226 66" className="qa-accent" />
      <path d="M166 104Q156 62 208 57Q248 50 267 76Q284 101 270 130Q253 160 209 149Q176 145 166 104Z" className="qa-body" />
      <Face part={face} />
      <g className="qa-eyes">
        <ellipse cx="210" cy="91" rx="17" ry="21" className="qa-cream" />
        <ellipse cx="243" cy="88" rx="15" ry="19" className="qa-cream" />
        <ellipse cx="214" cy="93" rx="7" ry="10" className="qa-dark" />
        <ellipse cx="247" cy="90" rx="6" ry="9" className="qa-dark" />
        <circle cx="216" cy="89" r="3" className="qa-spark" /><circle cx="249" cy="87" r="2.5" className="qa-spark" />
        <ellipse cx="197" cy="117" rx="12" ry="7" className="qa-cheek" />
      </g>
    </g>
  </svg>;
}
