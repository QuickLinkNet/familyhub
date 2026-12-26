/** Der gezeichnete Magnet. Beim Fangen fliegen ihm die Zutaten entgegen. */
export function Horseshoe({ pulling }: { pulling: boolean }) {
  return (
    <svg className={`fh-horseshoe${pulling ? ' is-pulling' : ''}`} viewBox="0 0 330 250" aria-hidden="true">
      <path className="is-trail" d="M88 206q-22 8 -46 2M96 226q-18 14 -40 14M74 178q-20 -2 -38 -14" />
      <g transform="translate(222 104) rotate(48)">
        <path className="is-red" d="M-74 74V-4a74 74 0 0 1 148 0v78H32V-4a32 32 0 0 0 -64 0v78z" />
        <path className="is-red-light" d="M-74 74V-4a74 74 0 0 1 148 0v78H58V-4a58 58 0 0 0 -116 0v78z" />
        <path className="is-shine" d="M-62 40V-4a62 62 0 0 1 40 -58" />
        <path className="is-tip" d="M-74 44h42v34h-42zM32 44h42v34H32z" />
        <path className="is-tip-light" d="M-74 44h14v34h-14zM32 44h14v34H32z" />
      </g>
      <g className="is-bite" transform="translate(108 200) rotate(-18)"><g>
        <circle className="is-tomato" r="25" /><circle className="is-tomato-shine" cx="-8" cy="-9" r="7" />
        <path className="is-leaf-dark" d="M0 -20l-13 -5 9 9 -6 7 10 -4 10 4 -6 -7 9 -9z" />
      </g></g>
      <g className="is-bite" transform="translate(62 138) rotate(20)"><g>
        <path className="is-cheese" d="M-26 12L22 -14q9 12 4 26z" /><path className="is-cheese-side" d="M-26 12h52v13h-52z" />
        <circle className="is-cheese-hole" cx="-6" cy="18" r="3.6" /><circle className="is-cheese-hole" cx="13" cy="8" r="3.4" />
      </g></g>
      <g className="is-bite" transform="translate(34 206) rotate(-30)"><g>
        <path className="is-leaf-dark" d="M0 0q17 -17 38 0q-19 15 -38 0z" /><path className="is-leaf" d="M0 0q17 -17 38 0z" />
      </g></g>
      <g className="is-bite" transform="translate(128 246) rotate(8) scale(.8)"><g>
        <path className="is-garlic" d="M0 -26q24 16 20 34t-20 18 -20 -18 20 -34z" /><path className="is-garlic-line" d="M0 -26q9 18 7 52M0 -26q-9 18 -7 52" />
      </g></g>
    </svg>
  );
}
