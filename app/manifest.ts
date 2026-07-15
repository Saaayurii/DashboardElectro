import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Energy Analytics Dashboard",
    short_name: "Energy Analytics",
    description: "Electric grid load time series decomposition dashboard.",
    start_url: "/login",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8fb",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.svg",
        sizes: "180x180",
        type: "image/svg+xml",
      },
    ],
  };
}
