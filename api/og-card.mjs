import { ImageResponse } from "@vercel/og";

const IMG_RE = /^\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png)$/;
const HEX_RE = /^[0-9a-fA-F]{6}$/;

export async function GET(request) {
  const url = new URL(request.url);
  const movie = url.searchParams.get("movie");
  const tv = url.searchParams.get("tv");
  const img = url.searchParams.get("img") || "";
  const rawColors = (url.searchParams.get("c") || "").split(",");

  const type = tv ? "tv" : "movie";
  const id = /^\d+$/.test(tv || movie || "") ? (tv || movie) : null;
  const colors = rawColors
    .map((c) => c.trim().replace(/^#/, ""))
    .filter((c) => HEX_RE.test(c))
    .slice(0, 6);

  const palette = colors.length ? colors : ["111317", "2b2d42", "8d99ae", "d90429", "edf2f4"];
  let frameUrl = IMG_RE.test(img) ? `https://image.tmdb.org/t/p/w1280${img}` : "";

  if (!frameUrl && id && process.env.TMDB_API_KEY) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${type}/${id}?api_key=${process.env.TMDB_API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data.backdrop_path) {
          frameUrl = `https://image.tmdb.org/t/p/w1280${data.backdrop_path}`;
        }
      }
    } catch {}
  }

  const swatches = palette.map((hex) => ({
    type: "div",
    props: {
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        flex: 1,
        gap: "5px"
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              width: "100%",
              height: "34px",
              borderRadius: "6px",
              backgroundColor: `#${hex}`,
              border: "1px solid rgba(255,255,255,0.14)"
            }
          }
        },
        {
          type: "span",
          props: {
            style: {
              fontSize: "13px",
              color: "#a1a1aa",
              letterSpacing: "0.06em"
            },
            children: `#${hex.toUpperCase()}`
          }
        }
      ]
    }
  }));

  const card = {
    type: "div",
    props: {
      style: {
        display: "flex",
        flexDirection: "column",
        width: "1200px",
        height: "628px",
        backgroundColor: "#0b0c0e",
        fontFamily: "sans-serif"
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              width: "1200px",
              height: "84px",
              padding: "10px 20px",
              gap: "18px",
              backgroundColor: "#0b0c0e",
              borderBottom: "1px solid rgba(255,255,255,0.08)"
            },
            children: [
              {
                type: "span",
                props: {
                  style: {
                    width: "126px",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#9ca3af",
                    letterSpacing: "0.18em"
                  },
                  children: "FRAMEVAULT"
                }
              },
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flex: 1,
                    gap: "12px",
                    alignItems: "center"
                  },
                  children: swatches
                }
              }
            ]
          }
        },
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              width: "1200px",
              height: "544px",
              backgroundColor: "#000000",
              overflow: "hidden"
            },
            children: frameUrl
              ? [
                  {
                    type: "img",
                    props: {
                      src: frameUrl,
                      width: 1200,
                      height: 544,
                      style: { objectFit: "cover", width: "1200px", height: "544px" }
                    }
                  }
                ]
              : []
          }
        }
      ]
    }
  };

  return new ImageResponse(card, {
    width: 1200,
    height: 628,
    headers: {
      "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable"
    }
  });
}
