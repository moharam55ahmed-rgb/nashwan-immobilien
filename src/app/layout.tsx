import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nashwan & Partner Immobilien | Exceptional Properties in Rhein-Neckar-Kreis",
  description: "Discover exceptional properties for sale and rent across the Rhein-Neckar-Kreis region. Personal brokerage with clear digital processes.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#F8F7F5] text-[#1C1C1C] antialiased">
        {children}
      </body>
    </html>
  );
}
