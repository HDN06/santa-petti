# Santa Petti · സാന്റാ പെട്ടി

*Some magic just needs a little winding.*

Santa Petti is an interactive Christmas music box built for **404 / SANTA FOUND**. Wind the brass key to open a snowy diorama, then wave to miniature Santa. The figurine, walnut grain, Christmas room, and winter skies are generated in code using TypeScript, Three.js, and Canvas.

<img width="1419" height="835" alt="image" src="https://github.com/user-attachments/assets/4a89614f-4223-44f2-8050-1fbd39c5a55e" />


## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create a production build in `dist/`.

## Explore

Drag the brass key or hold the winding button. After the reveal, drag to orbit, scroll or pinch to zoom, and select Santa to make him wave. With the main button focused, arrow keys and + / − move the open view. **Behind the Magic** shows the modeled geometry and live render statistics.

## Add background music

Place MP3s in `public/music/` as `track-1.mp3`, `track-2.mp3`, and `track-3.mp3`. Add any number of tracks from one to three. Select Play to start the record player. The SFX toggle controls the separately synthesized mechanical clicks.
