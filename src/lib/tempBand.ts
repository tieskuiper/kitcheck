// Temperature → colour band (brand/BRAND.md §4). The one place the seven thresholds live:
// the result scale, the temperature chart and the guide headers all read from here.
// Data colours only: always shown next to the number, never as decoration.

export type TempBandKey = 'freezing' | 'cold' | 'chilly' | 'cool' | 'mild' | 'warm' | 'hot'

export interface TempBand {
  key: TempBandKey
  /** Lowest whole °C in the band (−Infinity for the first) */
  fromC: number
  /** Highest whole °C in the band (Infinity for the last) */
  toC: number
  /** The guide page temperature that represents the band */
  guideC: number
  /** CSS colour (a brand token) */
  color: string
  /** Text colour that reads on the band colour */
  text: 'white' | 'ink'
}

export const TEMP_BANDS: readonly TempBand[] = [
  { key: 'freezing', fromC: -Infinity, toC: -3, guideC: -5, color: 'var(--color-temp-freezing)', text: 'white' },
  { key: 'cold',     fromC: -2,        toC: 2,  guideC: 0,  color: 'var(--color-temp-cold)',     text: 'ink' },
  { key: 'chilly',   fromC: 3,         toC: 7,  guideC: 5,  color: 'var(--color-temp-chilly)',   text: 'ink' },
  { key: 'cool',     fromC: 8,         toC: 12, guideC: 10, color: 'var(--color-temp-cool)',     text: 'ink' },
  { key: 'mild',     fromC: 13,        toC: 17, guideC: 15, color: 'var(--color-temp-mild)',     text: 'ink' },
  { key: 'warm',     fromC: 18,        toC: 22, guideC: 20, color: 'var(--color-temp-warm)',     text: 'ink' },
  { key: 'hot',      fromC: 23,        toC: Infinity, guideC: 25, color: 'var(--color-temp-hot)', text: 'white' },
]

/** The band for a temperature in °C (rounded to a whole degree first, as shown to riders). */
export function getTempBand(celsius: number): TempBand {
  const c = Math.round(celsius)
  return TEMP_BANDS.find(b => c <= b.toC) ?? TEMP_BANDS[TEMP_BANDS.length - 1]
}

/** Index of the band in TEMP_BANDS. */
export function tempBandIndex(celsius: number): number {
  return TEMP_BANDS.indexOf(getTempBand(celsius))
}
