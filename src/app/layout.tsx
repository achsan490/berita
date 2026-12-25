import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VERO — TRUTH WITHOUT BORDERS. | Portal Berita Digital Nasional",
  description:
    "VERO menyajikan fakta dan membangun perspektif. Portal berita digital nasional yang merangkum informasi aktual, akurat, dan berimbang dari berbagai sumber terpercaya.",
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('wartakini-theme');
    if (stored === 'dark' || (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@700;800&family=Playfair+Display:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
