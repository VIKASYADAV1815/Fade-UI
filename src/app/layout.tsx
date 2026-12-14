import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { StudioProvider } from "@/components/providers/StudioProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
