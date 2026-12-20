# FrameVault

Explore and download high-resolution, textless cinema frames, TV episode stills, and color palettes from iconic films and series.

## Preview

### Home & Iconic Classics
![FrameVault Home](screenshots/home.jpg)
The minimalist cinema landing page featuring a full-bleed behind-the-scenes hero, live TMDB search with instant autocomplete, quick-pick chips, a random classic shuffle button, and curated **Iconic Films** & **Iconic Series** shelves.

### Series Page & Episode Stills (`Succession`)
![FrameVault Series View](screenshots/series-page.jpg)
Dedicated TV series layout with **Season selector** (`Season 1–4+`), genuine in-episode stills labeled by episode, **Clean Backdrops** tab, clickable **Creator** & **Cinematography (DoP)** credits, direct **Serializd** link, shareable URL, extracted color palette strip, and one-click **ZIP (Top 10)** batch download.

### Movie Page & Dynamic Theming (`Taxi Driver`)
![FrameVault Movie View](screenshots/movie-page.jpg)
Film showcase that automatically tints the interface to match the selected movie's mood and palette, paired with **Scene Frames** & **4K / 2K** filtering, **Highest resolution** sorting, clickable **Director** & **Cinematography** filmographies, and a direct **Letterboxd** link.

### Fullscreen Lightbox & Studio Exports (`Blade Runner 2049`)
![FrameVault Lightbox](screenshots/lightbox.jpg)
Distraction-free fullscreen viewer displaying full **4K (`3840×2160`)** resolution details and frame navigation, complete with:
- **Save:** Bookmark favorite frames locally in your browser with no login required.
- **Palette Card:** Export the frame as a PNG card featuring 5 extracted colors, HEX codes, title, year, and credits.
- **Crop:** Center-crop locally for Desktop (`16:9`), Phone Wallpaper (`9:16`), Portrait Post (`4:5`), or X Banner (`3:1`).
- **Download:** One-click original-resolution download.

---

## Features
- **Dynamic Theming:** Auto-extracts colors from every film or series, plus 12 curated presets (including Pitch Black & Gallery White).
- **Clean Frames & Episode Stills:** Textless widescreen stills for movies and season-by-season episode frames for TV shows.
- **Palette Card & Aspect Ratio Crop:** Built-in client-side Canvas exports ready for X, Instagram, and wallpapers.
- **Batch ZIP & Saved Vault:** Download the top 10 frames as a ZIP file or save favorites locally via `localStorage`.
- **External Trackers & Shareable URLs:** Direct **Letterboxd** links for films, **Serializd** links for series, and direct URLs (`?movie={id}` / `?tv={id}&s={season}`).
- **Bilingual UI:** Switch cleanly between English and Arabic.

## Tech Stack
- Vanilla HTML / CSS / JavaScript
- Vercel Serverless Functions (`api/tmdb.js`, `api/image.js`) to keep the TMDB API key private
- [TMDB API](https://www.themoviedb.org/)
- [JSZip](https://stuk.github.io/jszip/) for client-side batch downloads

## Local Setup & Deployment
1. Clone this repository.
2. Add your TMDB API key as an environment variable named `TMDB_API_KEY` (in `.env.local` for local dev with `npx vercel dev`, or inside **Vercel → Settings → Environment Variables** for production).
3. Deploy on Vercel.

---

Built by **Ibrahim** · [X (@sle1i)](https://x.com/sle1i) · [GitHub](https://github.com/ibrahimII11)
