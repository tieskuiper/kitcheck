/**
 * Copy for the main guide at /guide/ ("what to wear cycling"): one section per temperature,
 * the dressing principles and the FAQ. The kit itself is generated from kitLogic (kitAt);
 * the notes here stay qualitative so they can't drift from the calculator.
 * Re-read the notes when thresholds in kitLogic change.
 */
import type { Faq } from './guideContent'

export interface Band {
  /** Feels-like temperature the kit is generated for */
  tempC: number
  /** Section heading */
  heading: string
  /** Hand-written note: what this band is about (no hard thresholds) */
  note: string
  /** Deeper page for this band */
  href: string
  linkLabel: string
}

export const BANDS: Band[] = [
  {
    tempC: -5,
    heading: 'Below freezing',
    note: 'Full winter kit with nothing left out: three layers on top, the warmest gloves and overshoes you own, and a skull cap that covers your ears. The cold is manageable when you are dressed for it; ice on shaded corners and bridges is the bigger risk.',
    href: '/guide/what-to-wear-cycling-minus-5-degrees/',
    linkLabel: 'Full kit at -5°C',
  },
  {
    tempC: 0,
    heading: 'Around freezing',
    note: 'Proper winter riding. Two warm layers on top, thermal bib tights, and thermal gloves and overshoes over thermal socks. Your hands and feet decide how long you can stay out, so spend there first.',
    href: '/guide/what-to-wear-cycling-0-degrees/',
    linkLabel: 'Full kit at 0°C',
  },
  {
    tempC: 5,
    heading: 'Cold',
    note: 'Still winter kit on your body, but regular bib tights are enough on your legs. Warm gloves and overshoes matter more here than an extra layer on your chest.',
    href: '/guide/what-to-wear-cycling-5-degrees/',
    linkLabel: 'Full kit at 5°C',
  },
  {
    tempC: 10,
    heading: 'Cool',
    note: 'The in-between temperature, and the one riders get wrong most. Long sleeves, bib shorts with leg warmers and light gloves cover it; the warmers come off if the day warms up. Light overshoes or toe covers keep your feet comfortable.',
    href: '/guide/what-to-wear-cycling-10-degrees/',
    linkLabel: 'Full kit at 10°C',
  },
  {
    tempC: 15,
    heading: 'Mild',
    note: 'Short sleeves and bib shorts are back. Arm and knee warmers are worth taking for a fresh start or a long descent; most riders push them down after the first climb.',
    href: '/guide/what-to-wear-cycling-15-degrees/',
    linkLabel: 'Full kit at 15°C',
  },
  {
    tempC: 20,
    heading: 'Warm',
    note: 'Summer kit, plain and simple: a summer jersey and bib shorts. What matters now is not clothing but sunscreen and a second bottle.',
    href: '/guide/what-to-wear-cycling-20-degrees/',
    linkLabel: 'Full kit at 20°C',
  },
  {
    tempC: 25,
    heading: 'Hot',
    note: 'The lightest jersey you own, ideally light-coloured with a full zip. Drink more than you think, and keep the hardest efforts for the cooler part of the day.',
    href: '/guide/what-to-wear-cycling-25-degrees/',
    linkLabel: 'Full kit at 25°C',
  },
  {
    tempC: 30,
    heading: 'Real heat',
    note: 'Kit no longer gets lighter; the ride has to. Start early, shorten the route, plan water stops and ride a notch easier on the climbs. Sunscreen on everything the sun can reach.',
    href: '/guide/summer-cycling-clothing/',
    linkLabel: 'Summer cycling guide',
  },
]

export interface Principle { heading: string; body: string; link?: { href: string; label: string } }

export const PRINCIPLES: Principle[] = [
  {
    heading: 'Dress for the feels-like temperature',
    body: 'The number on the thermometer is not what you ride in. The forecast’s feels-like temperature includes wind chill and humidity, and on a bike you add your own speed on top. kitcheck.cc works from the feels-like temperature for every hour of your ride.',
  },
  {
    heading: 'Start slightly cold',
    body: 'If you are comfortable standing at the door, you are overdressed. You warm up within ten minutes of riding, and a jersey soaked with sweat gets cold on the first descent. Feeling a little chilly at the start is the sign you got it right.',
  },
  {
    heading: 'Layer, don’t bulk up',
    body: 'Three thin layers beat one thick one: a base layer that moves sweat away from your skin, an insulating layer (a long-sleeve or winter jersey), and a shell against wind or rain. Layers let you adjust; a thick jacket only lets you sweat.',
    link: { href: '/guide/when-to-wear-a-base-layer-cycling/', label: 'When to wear a base layer' },
  },
  {
    heading: 'Hands, feet and head first',
    body: 'Effort warms your body, but your hands and feet barely benefit: they sit in the wind and hardly move. Gloves and overshoes decide whether a cold ride is fine or miserable. You keep one pair for the whole ride, so choose for the coldest part.',
    link: { href: '/guide/when-to-wear-winter-cycling-gloves/', label: 'When to wear winter gloves' },
  },
  {
    heading: 'Effort changes everything',
    body: 'A hard ride feels several degrees warmer than an easy one, so you can wear lighter layers on your body. Your hands and feet don’t warm up nearly as much, and near freezing the winter layers stay on even when racing. kitcheck.cc adjusts the kit for your effort level.',
  },
  {
    heading: 'Plan for the whole ride',
    body: 'A morning ride can warm up by ten degrees, and rain can arrive halfway. Take warmers you can remove, a packable jacket if showers are possible, and check the forecast for the hours you are actually out.',
    link: { href: '/guide/best-time-to-start-a-bike-ride/', label: 'Best time to start a ride' },
  },
]

export const GUIDE_FAQ: Faq[] = [
  {
    q: 'What should I wear cycling today?',
    a: 'That depends on the forecast for the hours you ride, how hard you go and how warm you run. The kitcheck.cc calculator on the homepage takes all three and gives you a full kit list for your ride, in °C or °F, free and without an app.',
  },
  {
    q: 'What temperature is too cold for cycling?',
    a: 'There is no fixed limit: with the right kit, riding below freezing is fine for many riders. The real limits are ice on the road, strong wind chill and how long your hands and feet stay warm. In real cold, keep rides shorter and closer to home, and skip the ride when roads are icy.',
  },
  {
    q: 'Does ride intensity affect what cycling kit I need?',
    a: 'Yes. A hard effort can feel 4–8°C warmer than an easy ride, so you need fewer layers on your body, except near freezing, where kitcheck.cc keeps the winter layers and mentions the lighter option. Your hands and feet don’t warm up nearly as much, so even when racing in the cold you still want proper gloves and overshoes.',
  },
  {
    q: 'Should I wear bib shorts or bib tights?',
    a: 'At a moderate pace: bib tights below about 8°C (46°F), bib shorts with leg warmers from about 8 to 11°C (46–52°F), bib shorts with knee warmers up to about 14°C (57°F), and bib shorts alone above that, with knee warmers optional on fresh days. Strong wind pushes those switch points up. kitcheck.cc picks the right option for your actual conditions.',
  },
  {
    q: 'When do I need a cycling gilet?',
    a: 'A gilet is worth it when the wind is strong (over about 25 km/h, 16 mph) and it is cool rather than cold, or on routes with long descents. It keeps your chest warm without overheating on climbs, and packs into a jersey pocket. In rain, take a rain jacket instead.',
  },
  {
    q: 'What cycling kit do I need for riding in rain?',
    a: 'It depends on the temperature. In cold rain you want a proper waterproof jacket, waterproof gloves and waterproof overshoes, because cold, wet hands and feet go numb fast. In mild rain a packable jacket is enough, and in warm rain many riders skip the jacket. kitcheck.cc reads the rain chance from the forecast and scales the rain kit to the temperature.',
  },
]
