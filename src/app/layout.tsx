import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { StudioProvider } from "@/components/providers/StudioProvider";
import "./globals.css";

// Self-hosted: next/font/google downloads at build time, which fails intermittently in CI
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fade UI — Crafted React Components, Workflows & Fading Motion",
  description:
    "Production-grade React components, branching AI workflows, and living product blocks engineered with silky blur-fades, vapor dissolve, and micro-acoustics.",
};

const INIT_SCRIPT = `
(function() {
  try {
    var t = localStorage.getItem('tactile-theme');
    var dark = t ? t === 'dark' : false;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Script id="tactile-theme-init" strategy="beforeInteractive">
          {INIT_SCRIPT}
        </Script>
        <StudioProvider>{children}</StudioProvider>
      </body>
    </html>
  );
}
