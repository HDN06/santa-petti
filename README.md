# Santa Petti · സാന്റാ പെട്ടി 🎄

*Some magic just needs a little winding.*

I built **Santa Petti** for **404: SANTA FOUND**, an online creative coding competition organized by **FOSS Club SSET** at **SCMS School of Engineering & Technology**.

<img width="1419" height="835" alt="image" src="https://github.com/user-attachments/assets/4a89614f-4223-44f2-8050-1fbd39c5a55e" />

I wanted finding Santa to feel like opening a Christmas present. So I hid him inside an old music box and made the brass key part of the reveal. The name, *Santa Petti*, is a nod to the Malayalam word **പെട്ടി** (*petti*), meaning “box.”

## Open the box

1. Drag the brass key or hold **Wind the Music Box**. The key clicks, warm light leaks through the lid, and the box opens.
2. A tiny Santa waves from a snowy diorama as the Christmas trees turn. Click Santa to get another wave, drag to orbit, or scroll or pinch to zoom.
3. Play music on the vintage record player, replay the reveal, or open **Behind the Magic** to see the wireframe and live render stats.

## How I built it

I used **Three.js, TypeScript, and Vite**. Santa, the trees, and the room are modeled in code. Canvas generates the walnut grain and winter sky, and Web Audio synthesizes the mechanical clicks. The record player uses separate MP3 files.


## Run locally

Requires Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Run `npm run build` for a production build. The player looks for `track-1.mp3` through `track-3.mp3` in `public/music/`.

Ideas, bug reports, and pull requests are welcome.
