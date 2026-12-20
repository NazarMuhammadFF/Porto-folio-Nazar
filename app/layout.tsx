import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { headers } from "next/headers";
import { PreferencesProvider } from "../components/providers/PreferencesProvider";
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

const themeInitScript = `(function(){try{var t=localStorage.getItem("nazar_theme");document.documentElement.dataset.theme=t==="light"?"light":"dark";var l=localStorage.getItem("nazar_locale");if(l==="id"||l==="en"){document.documentElement.lang=l;}}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);
  const title = "Nazar Muhammad Fikri Fadillah | Game Developer & Digital Creator";
  const description =
    "Portfolio Nazar Muhammad Fikri Fadillah: game development, UI/UX design, AI development, and frontend engineering.";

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
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "Nazar Portfolio",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "Nazar portfolio social preview" }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og.png"],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${jetBrainsMono.variable}`}>
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
