import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { headers } from "next/headers";
import { PreferencesProvider } from "../components/providers/PreferencesProvider";
import { getDictionary } from "../lib/i18n";
import { getRequestLocale } from "../lib/locale-server";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const themeInitScript = `(function(){try{var p=new URLSearchParams(window.location.search);var isPrev=p.has("_preview");var pt=isPrev?p.get("_preview_theme"):null;var pl=isPrev?p.get("_preview_locale"):null;var t=(pt==="light"||pt==="dark")?pt:localStorage.getItem("nazar_theme");document.documentElement.dataset.theme=t==="light"?"light":"dark";var l=(pl==="id"||pl==="en")?pl:localStorage.getItem("nazar_locale");if(l==="id"||l==="en"){document.documentElement.lang=l;}}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const [requestHeaders, locale] = await Promise.all([
    headers(),
    getRequestLocale(),
  ]);
  const t = getDictionary(locale);
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3040";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const title = t.meta.title;
  const description = t.meta.description;

  return {
    metadataBase,
    title,
    description,
    keywords: [
      "Nazar Muhammad Fikri Fadillah",
      "Game Developer",
      "UI/UX Designer",
      "AI Developer",
      "Frontend Developer",
      "Portfolio",
    ],
    authors: [{ name: "Nazar Muhammad Fikri Fadillah" }],
    creator: "Nazar Muhammad Fikri Fadillah",
    alternates: { canonical: "/" },
    icons: {
      icon: "/favicon.svg",
      shortcut: "/favicon.svg",
      apple: "/apple-touch-icon.png",
    },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: t.meta.siteName,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.png"],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getRequestLocale();

  return (
    <html lang={locale} data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}>
        <PreferencesProvider initialLocale={locale}>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
