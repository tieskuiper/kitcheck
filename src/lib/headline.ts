/**
 * Headlines are lowercased with CSS (brand §5), never by editing the text. Temperatures
 * keep their case ("10°C", not "10°c"): wrap them so `normal-case` and tabular figures apply.
 */
export function keepUnits(html: string): string {
  return html.replace(/(-?\d+(?:\.\d+)?\s?°[CF])/g, '<span class="normal-case kc-num">$1</span>')
}
