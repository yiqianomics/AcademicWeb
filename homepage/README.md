# Personal homepage

On GitHub Pages, the root URL opens the particle intro. Enter Homepage leads to `index.html`. Direct links such as `/#publications` skip the intro. Local files also open directly without Node.

- Edit the title, navigation, biography, and contact links in `Landing.tsx`.
- Edit citations and academic records in `template.html`.
- Edit layout in `style.css`, font faces in `fonts.css`, and interactive behavior in `interactions.ts` and `proximity.ts`. The name shares the intro’s `fuzzy.js` effect.
- One fixed canvas spans the profile and academic sections, inspired by the Type view of [character-ocean](https://github.com/jiezi1234/character-ocean). Fish movement and silhouettes are adapted from [ascii-sharks](https://github.com/stackedlol/ascii-sharks) (MIT, see `ocean/LICENSE`). The animation pauses when the tab is hidden and draws a still frame for reduced motion.
- The local font files and their licenses are in `../personal-assets/`.

Run these commands from this directory after editing the source. Use Node 22.12 or newer.

```sh
npm ci --ignore-scripts
npm run build
```

The build renders React into static HTML and uses Vite to bundle Tailwind CSS and Framer Motion. It writes the homepage to the repository root and copies the page, intro, and assets to `docs/`. HRIC and the Cycle tutorials are independent.
