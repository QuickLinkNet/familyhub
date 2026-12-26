const left = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const flip = (bits: string) => [...bits].map(bit => (bit === '1' ? '0' : '1')).join('');
const mirror = (bits: string) => [...bits].reverse().join('');
/** Welche Ziffern der linken Hälfte gespiegelt sind, verrät die erste Ziffer. */
const parity = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

/** Ein EAN-13 als 95 Module, 1 = Strich. */
export function eanModules(code: string): string {
  const digits = [...code].map(Number);
  const first = digits.slice(1, 7).map((digit, index) => (parity[digits[0]][index] === 'L' ? left[digit] : mirror(flip(left[digit]))));
  const second = digits.slice(7).map(digit => flip(left[digit]));
  return `101${first.join('')}01010${second.join('')}101`;
}

/** Zusammenhängende Striche als Position und Breite. Die Randzeichen reichen tiefer als die Ziffern. */
export function eanBars(code: string) {
  return [...eanModules(code).matchAll(/1+/g)].map(({ index, 0: bar }) => ({ x: index, width: bar.length, isGuard: index < 3 || (index >= 45 && index < 50) || index >= 92 }));
}
