# FrameVault

Explore and download high-resolution, textless cinema frames, TV episode stills, and color palettes from iconic films and series.

## Features
- **Dynamic Theming:** Automatically adapts the interface palette to the selected film or series, plus 12 curated cinema presets (including OLED Black and Light Mode).
- **Clean Frames & Episode Stills:** Widescreen textless stills for movies and season-by-season episode frames for series.
- **Palette Card Export:** Export any frame as a ready-to-share PNG card featuring its 5 extracted colors, hex codes, and credits.
- **Aspect Ratio Crop:** Download frames cropped locally for Desktop (`16:9`), Phone Wallpaper (`9:16`), Portrait Post (`4:5`), and X Banner (`3:1`).
- **Batch ZIP & Saved Vault:** Download the top 10 frames as a ZIP file or bookmark favorite frames locally with no login required.
- **Cinematography Credits & Links:** Clickable Director / DoP filmographies, direct **Letterboxd** links for movies, **Serializd** links for series, and shareable direct URLs.
- **Bilingual UI:** Switch smoothly between English and Arabic.

## Tech Stack
- Vanilla HTML / CSS / JavaScript
- Vercel Serverless Functions (`api/tmdb.js`, `api/image.js`) to keep the TMDB API key private
- [TMDB API](https://www.themoviedb.org/)

## Local Setup & Deployment
1. Clone this repository.
2. Add your TMDB API key as an environment variable named `TMDB_API_KEY` (in `.env.local` for local dev with `npx vercel dev`, or inside **Vercel → Settings → Environment Variables** for production).
3. Deploy on Vercel.
