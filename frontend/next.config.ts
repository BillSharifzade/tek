import type { NextConfig } from "next";

// размещение под подпутём домена (dchr.koinotinav.com/tek): задаётся при сборке образа
const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/+$/, "") || undefined;

const nextConfig: NextConfig = {
  basePath,
  // картинки — готовые SVG/webp из /public и /art: отдаём как есть; свой loader добавляет basePath и ведёт
  // загруженные в панели картинки («/api/v1/files/…») на адрес API
  images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
  // dev server is reached through 127.0.0.1 / docker bridge as well as localhost
  allowedDevOrigins: ["127.0.0.1", "localhost", "172.17.0.1"],
  output: "standalone",
  poweredByHeader: false,
  devIndicators: false,
  reactStrictMode: true,
  // страница СЭС переехала в раздел «Солнечная энергетика · TEC Solar»
  async redirects() {
    return [
      { source: "/services/solnechnye-elektrostantsii", destination: "/solar", permanent: true },
      // разделы старого сайта tectj.com (Битрикс): домен переадресуется на tec.tj с тем же путём (deploy/Caddyfile.tec.tj)
      ...[
        ["/company", "/about"],
        ["/company/reviews", "/about"],
        ["/company/certificates", "/about#certificates"],
        ["/company/brands", "/brands"],
        ["/company/news", "/news"],
        ["/company/news/:id", "/news"],
        ["/company/jobs", "/vacancies"],
        ["/company/jobs/:id", "/vacancies"],
        ["/our-services", "/services"],
        ["/our-services/783", "/services/obsluzhivanie-dgu-ibp"],
        ["/our-services/1394", "/services/obsluzhivanie-dgu-ibp"],
        ["/our-services/784", "/services/podderzhka-v-proektirovanii"],
        ["/our-services/:id", "/services"],
        ["/personal/:path*", "/"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  // базовые заголовки безопасности (HSTS ставит reverse proxy с TLS)
  async headers() {
    return [
      {
        // картинки из /public меняются только с релизом — кешируем на неделю
        source: "/:dir(figma|products|brands|brand|corporate|categories|banners|news|projects|services|configurators)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
