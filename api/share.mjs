const BOT_RE = /twitterbot|facebookexternalhit|whatsapp|telegrambot|discordbot|slackbot|linkedinbot|applebot|imessage|embedly|pinterest|googlebot|bingbot|bot|crawler|spider|preview/i;
const IMG_RE = /^\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png)$/;

function esc(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function GET(request) {
  const url = new URL(request.url);
  const origin = url.origin;
  const movie = url.searchParams.get("movie");
  const tv = url.searchParams.get("tv");
  const mode = url.searchParams.get("mode");
  const img = url.searchParams.get("img") || "";
  const colors = url.searchParams.get("c") || "";
  const season = url.searchParams.get("s") || "";

  const type = tv ? "tv" : "movie";
  const id = /^\d+$/.test(tv || movie || "") ? (tv || movie) : null;

  const targetParams = new URLSearchParams();
  if (id) {
    targetParams.set(type, id);
    if (type === "tv" && /^\d+$/.test(season)) targetParams.set("s", season);
    if (IMG_RE.test(img)) targetParams.set("img", img);
  }
  const targetPath = id ? `/?${targetParams.toString()}` : "/";

  const ua = request.headers.get("user-agent") || "";
  if (!BOT_RE.test(ua)) {
    return Response.redirect(new URL(targetPath, origin).toString(), 302);
  }

  let title = "FrameVault — Cinema in Every Frame";
  let desc = "Explore and download clean high-resolution cinema frames and color palettes.";
  let ogImage = `${origin}/hero-cinema.jpg`;

  if (id && process.env.TMDB_API_KEY) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${type}/${id}?api_key=${process.env.TMDB_API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        const name = data.title || data.name || "FrameVault";
        const year = (data.release_date || data.first_air_date || "").slice(0, 4);
        const fullTitle = year ? `${name} (${year})` : name;

        if (mode === "card") {
          title = `${fullTitle} — Color Palette | FrameVault`;
          desc = `Color palette & cinema frame from ${fullTitle}. Open on FrameVault for 4K stills.`;
          const imgPart = IMG_RE.test(img) ? `&img=${encodeURIComponent(img)}` : "";
          ogImage = `${origin}/api/og-card?${type}=${id}${imgPart}&c=${encodeURIComponent(colors)}&v=2`;
        } else {
          title = `${fullTitle} — FrameVault`;
          desc = `Explore 4K frames & color palettes from ${fullTitle} on FrameVault.`;
          if (IMG_RE.test(img)) {
            ogImage = `https://image.tmdb.org/t/p/w1280${img}`;
          } else if (data.backdrop_path) {
            ogImage = `https://image.tmdb.org/t/p/w1280${data.backdrop_path}`;
          }
        }
      }
    } catch {}
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="628" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
</head>
<body>
  <script>location.replace(${JSON.stringify(targetPath)});</script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400"
    }
  });
}
