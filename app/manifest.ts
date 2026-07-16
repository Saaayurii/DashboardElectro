import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ЭнергоАналитика - Декомпозиция нагрузки электросети",
    short_name: "ЭнергоАналитика",
    description: "Аналитика и декомпозиция временного ряда нагрузки электрической сети.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#071322",
    theme_color: "#071322",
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
