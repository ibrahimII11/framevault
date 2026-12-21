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
  let title = "FrameVault";
  let year = "";
  let frameUrl = IMG_RE.test(img) ? `https://image.tmdb.org/t/p/w1280${img}` : "";

  if (id && process.env.TMDB_API_KEY) {
    try {
      const res = await fetch(
        `https://api.themoviedb.org/3/${type}/${id}?api_key=${process.env.TMDB_API_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        title = (data.title || data.name || "FrameVault").slice(0, 60);
        year = (data.release_date || data.first_air_date || "").slice(0, 4);
        if (!frameUrl && data.backdrop_path) {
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
        gap: "8px"
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              width: "100%",
              height: "54px",
              borderRadius: "8px",
              backgroundColor: `#${hex}`,
              border: "1px solid rgba(255,255,255,0.14)"
            }
          }
        },
        {
          type: "span",
          props: {
            style: {
              fontSize: "14px",
              color: "#9ca3af",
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
        height: "630px",
        backgroundColor: "#0b0c0e",
        padding: "24px",
        gap: "18px",
        fontFamily: "sans-serif"
      },
      children: [
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              width: "1152px",
              height: "430px",
              borderRadius: "14px",
              overflow: "hidden",
              backgroundColor: "#14161a",
              border: "1px solid rgba(255,255,255,0.1)"
            },
            children: frameUrl
              ? [
                  {
                    type: "img",
                    props: {
                      src: frameUrl,
                      width: 1152,
                      height: 430,
                      style: { objectFit: "cover", width: "1152px", height: "430px" }
                    }
                  }
                ]
              : []
          }
        },
        {
          type: "div",
          props: {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "1152px",
              height: "134px",
              gap: "24px"
            },
            children: [
              {
                type: "div",
                props: {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    width: "340px",
                    gap: "6px"
                  },
                  children: [
                    {
                      type: "span",
                      props: {
                        style: {
                          fontSize: "26px",
                          fontWeight: 700,
                          color: "#ffffff"
                        },
                        children: title
                      }
                    },
                    {
                      type: "span",
                      props: {
                        style: {
                          fontSize: "16px",
                          color: "#9ca3af",
                          letterSpacing: "0.14em"
                        },
                        children: year ? `${year}  ·  FRAMEVAULT` : "FRAMEVAULT"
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
                    flex: 1,
                    gap: "12px",
                    alignItems: "center"
                  },
                  children: swatches
                }
              }
            ]
          }
        }
      ]
    }
  };

  return new ImageResponse(card, {
    width: 1200,
    height: 630,
    headers: {
      "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable"
    }
  });
}
