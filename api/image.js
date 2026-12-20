// Vercel Serverless Function: /api/image
// Provides CORS-safe image loading (for Palette Card, Aspect Ratio Crop, ZIP export & theme extraction)
// and instant 1-click file downloads with proper filenames.

const ALLOWED_SIZES = new Set(["w300", "w500", "w780", "w1280", "original"]);
const VALID_PATH = /^\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { path, size = "w300", download, name, cors } = req.query;

  if (!path || typeof path !== "string" || !VALID_PATH.test(path)) {
    return res.status(400).json({ error: "Invalid image path." });
  }

  const safeSize = ALLOWED_SIZES.has(size) ? size : "w300";
  let imageUrl = `https://image.tmdb.org/t/p/${safeSize}${path}`;

  try {
    let response = await fetch(imageUrl);
    if (!response.ok) {
      return res.status(response.status).json({ error: "Image not found." });
    }

    const contentLength = Number(response.headers.get("content-length") || 0);

    // Vercel serverless payload limit is 4.5MB.
    // For browser canvas/ZIP requests (cors=1), cleanly step down to w1280 instead of redirecting cross-origin.
    if (contentLength > 4100000) {
      if (cors === "1" && safeSize === "original") {
        imageUrl = `https://image.tmdb.org/t/p/w1280${path}`;
        response = await fetch(imageUrl);
        if (!response.ok) {
          return res.status(response.status).json({ error: "Image fallback failed." });
        }
      } else {
        return res.redirect(302, imageUrl);
      }
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const arrayBuffer = await response.arrayBuffer();
    let buffer = Buffer.from(arrayBuffer);

    if (buffer.length > 4100000) {
      if (cors === "1" && safeSize === "original") {
        const fbRes = await fetch(`https://image.tmdb.org/t/p/w1280${path}`);
        if (fbRes.ok) {
          buffer = Buffer.from(await fbRes.arrayBuffer());
        } else {
          return res.redirect(302, imageUrl);
        }
      } else {
        return res.redirect(302, imageUrl);
      }
    }

    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", "public, max-age=86400, s-maxage=604800");

    if (download === "1") {
      const safeName = (typeof name === "string" ? name : "framevault-frame")
        .replace(/[^a-zA-Z0-9._-]/g, "-")
        .replace(/-+/g, "-")
        .slice(0, 80);
      const finalName = safeName.endsWith(".jpg") ? safeName : `${safeName}.jpg`;
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${finalName}"`
      );
    }

    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch image." });
  }
};
