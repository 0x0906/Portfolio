import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "./motion";
import { description, siteUrl, title } from "./site";
import { defaultPalette, paletteKey, palettes } from "./palettes";
import "./globals.css";
import "./palettes.css";

const geist = localFont({
  src: "../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  weight: "100 900",
  display: "swap",
});

const images = siteUrl && [{
  url: new URL("/portfolio-card.png", siteUrl),
  width: 1200,
  height: 630,
  alt: "Vignesh, backend developer working with Node.js, TypeScript and PostgreSQL",
}];

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Vignesh" }],
  alternates: siteUrl && { canonical: siteUrl },
  openGraph: {
    type: "website",
    siteName: "Vignesh",
    title,
    description,
    url: siteUrl,
    images,
  },
  twitter: { card: "summary_large_image", title, description, images },
};

export const viewport: Viewport = { colorScheme: "only light", themeColor: "#fafbf7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className} data-scroll-behavior="smooth" data-palette={defaultPalette} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
        document.documentElement.dataset.booting = "";
        (function () {
          let timer;
          function syncHoliday() {
            const now = new Date();
            const december = now.getMonth() === 11;
            const januaryFirst = now.getMonth() === 0 && now.getDate() === 1;
            const root = document.documentElement;
            const preview = new URLSearchParams(location.search).get("preview");
            if (preview === "christmas" || preview === "new-year" || preview === "halloween") {
              root.dataset.holiday = preview;
            } else if (now.getMonth() === 9 && now.getDate() >= 25) {
              root.dataset.holiday = "halloween";
            } else if (januaryFirst || (december && now.getDate() > 25)) {
              root.dataset.holiday = "new-year";
            } else if (december) {
              root.dataset.holiday = "christmas";
            } else {
              delete root.dataset.holiday;
            }
            if (root.dataset.holiday === "new-year") {
              root.style.setProperty("--new-year", JSON.stringify(String(now.getFullYear() + (januaryFirst ? 0 : 1))));
            } else {
              root.style.removeProperty("--new-year");
            }
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            clearTimeout(timer);
            timer = setTimeout(syncHoliday, midnight - now);
          }
          syncHoliday();
          window.addEventListener("pageshow", syncHoliday);
          document.addEventListener("visibilitychange", syncHoliday);
        })();
        window.addEventListener("error", function(event) {
          if (event.target instanceof HTMLScriptElement) delete document.documentElement.dataset.booting;
        }, true);
        try {
          const palette = localStorage.getItem("${paletteKey}");
          if (${JSON.stringify(Object.keys(palettes))}.includes(palette)) document.documentElement.dataset.palette = palette;
        } catch {}` }} />
      </head>
      <body><MotionProvider>{children}</MotionProvider></body>
    </html>
  );
}
