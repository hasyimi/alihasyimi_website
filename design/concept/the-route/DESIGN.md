# The Route: design of alihasyimi.com

A visitor asks "who is this person and what has Ali done?". The page answers with one route from 2010 to today, told on a phone. At the last stop the phone turns over and shows the software the company builds.

## Five principles
1. One device tells the whole story. The map phone becomes the product phone; there is never a second one.
2. On a phone, the visitor's own phone is the device. Every chapter fills the screen; no phone is drawn inside it.
3. The text leaves before the picture changes, and returns when the change is done.
4. Only real things: real years, real photos, real app screens with demo data.
5. One filled button at a time.

## Colour
All tokens are in `tokens/tokens.css`. Text pairs reach at least 4.5:1.

| Token | Job |
|---|---|
| `--mist` | Page |
| `--foam` | Cards, map labels, phone screen |
| `--deep` | Phone body, main button, dark band |
| `--ink`, `--muted` | Headings and text, secondary text |
| `--route` | The route, links, focus |
| `--here` | The stop you are at, nothing else |
| `--zana`, `--zen` | Ground behind each product, taken from the product itself |

## Type
Bricolage Grotesque 700 for headings and years, Instrument Sans 400 and 600 for everything else. Both are served from `fonts/`. Body is 17px on both sizes; chapter headings are 34 to 54px on desktop and 25px on a phone (22px on short phones); nothing is under 14px.

## Layout
- Over 1000px: text on the left, the phone fixed on the right, Ali's face in the free space beside it.
- Up to 1000px: one full screen per chapter, the text on a card 10px from the edges with a 22px radius. "Current work" (later "Companies") and "Contact" stay in reach at the top right.
- On a phone each product has one screen; on desktop two.
- Always check 1280 and 390, then 320 wide and a short phone.

## Motion
- Everything follows the scroll, so it plays the same backwards.
- Same product: slide. New product: turn over.
- On a phone: the card leaves, the screen changes, the next card arrives. If scrolling stops halfway, it goes on to the nearer screen.
- Photos open out of their stop on the map and close back into it.
- With reduced motion, each change is instant.
- Only stops that can be seen can be tapped or reached by keyboard.

## Words and pictures
English only. Plain sentences with a fact in them. No em dashes, no slogans. Photos are Ali's own, plus one K-Laser photo from klaser.id. App screens are captures of the real apps in English with invented data.

## Not allowed
A drawn phone inside a phone screen, redrawn or invented app screens, real school or customer names in a screen, an Indonesian screen on the page.

## References
- Polarsteps: the picture changes on the phone while the page scrolls.
- Steven Bartlett: few elements, large type, calm space.
