# Santa Petti 🎅

Santa Petti is an interactive 3D Christmas music box built for **404: Santa Found**. Wind the brass key to open the box and reveal a miniature Santa in a snowy diorama. Wave to Santa or close the box to play again.

## Run locally

Use Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to create a production build in `dist/`.

## Add background music

Place your MP3s in `public/music/` as `track-1.mp3`, `track-2.mp3`, and `track-3.mp3`. One track is enough to enable **Play music**. The bottom-right controls let you play, stop, mute, and switch between available tracks.

Built with TypeScript, Three.js, and Vite.
