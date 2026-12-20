// Vercel Serverless Function: /api/tmdb
// Keeps your TMDB API key 100% hidden on the server via Environment Variables.

const ALLOWED_ENDPOINTS = [
  /^search\/(movie|tv|multi)$/,
  /^trending\/(movie|tv|all)\/(day|week)$/,
  /^(movie|tv)\/\d+$/,
  /^(movie|tv)\/\d+\/images$/,
  /^tv\/\d+\/season\/\d+$/,
  /^tv\/\d+\/season\/\d+\/episode\/\d+\/images$/,
  /^person\/\d+$/,
  /^person\/\d+\/(combined_credits|movie_credits|tv_credits)$/,
];

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const API_KEY = process.env.TMDB_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({
      error: "TMDB_API_KEY is not configured in Vercel Environment Variables.",
    });
  }

  const { endpoint, ...params } = req.query;
  if (!endpoint || typeof endpoint !== "string") {
    return res.status(400).json({ error: "Missing endpoint parameter." });
  }

  const cleanEndpoint = endpoint.replace(/^\/+|\/+$/g, "");
  const isAllowed = ALLOWED_ENDPOINTS.some((pattern) =>
    pattern.test(cleanEndpoint)
  );

  if (!isAllowed) {
    return res.status(403).json({ error: "Endpoint not allowed." });
  }

  const url = new URL(`https://api.themoviedb.org/3/${cleanEndpoint}`);
  const headers = { Accept: "application/json" };

  if (API_KEY.startsWith("eyJ") && API_KEY.length > 60) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  } else {
    url.searchParams.set("api_key", API_KEY);
  }

  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value.length > 0) {
      url.searchParams.set(key, value);
    }
  }

  try {
    const response = await fetch(url.toString(), { headers });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400"
    );
    return res.status(200).json(data);
  } catch (err) {
    return res.status(500).json({ error: "Failed to contact TMDB API." });
  }
};
