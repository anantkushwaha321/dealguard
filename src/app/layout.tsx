import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { UpdateBanner } from "@/components/UpdateBanner";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DealGuard — Brand Deal Contract Scanner & Usage Rights Pricer",
  description:
    "Catch perpetuity, unpaid whitelisting, AI likeness cloning, and Net-90 traps inside creator and UGC brand deal contracts. 100% browser-side, zero uploads.",
  manifest: "/manifest.json",
};

const themeInitScript = `(function(){try{var t=localStorage.getItem('dealguard_theme');document.documentElement.dataset.mode=(t==='light'||t==='dark')?t:'dark';}catch(e){document.documentElement.dataset.mode='dark';}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-mode="dark"
      suppressHydrationWarning
      className={`${newsreader.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-[var(--bg)] text-[var(--ink)]">
        <UpdateBanner />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
