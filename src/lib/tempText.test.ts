import { describe, expect, it } from 'vitest'
import { toFahrenheitText } from './tempText'

describe('toFahrenheitText', () => {
  const rows: [string, string, string][] = [
    ['8°C (46°F)', '46°F (8°C)', 'pair swaps round'],
    ['8–12°C (46–54°F)', '46–54°F (8–12°C)', 'range pair (en dash)'],
    ['8 to 11°C (46–52°F)', '46 to 52°F (8–11°C)', 'mixed separators (current behaviour)'],
    ['4–8°C warmer', '7–14°F warmer', 'difference, x1.8 without +32'],
    ['From 8 to 11°C', 'From 46 to 52°F', 'lone range'],
    ['Below -5°C', 'Below 23°F', 'negative'],
    ['10°C and 20°C', '50°F and 68°F', 'several in one string'],
    ['3°C colder than 5°C (41°F)', '5°F colder than 41°F (5°C)', 'difference and pair together'],
    ['50°F', '10°C', 'node that is only °F becomes °C'],
    ['(50°F)', '(10°C)', 'only °F in brackets'],
    ['59°F is 15°C', '59°F is 15°C', 'already gives both: untouched'],
    ['no degrees', 'no degrees', 'no ° at all'],
  ]
  for (const [input, output, rule] of rows) {
    it(`${rule}: ${input}`, () => {
      expect(toFahrenheitText(input)).toBe(output)
    })
  }
})
