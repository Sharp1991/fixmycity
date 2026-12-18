import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";
import "maplibre-gl/dist/maplibre-gl.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "FixMyCity | Community Civic Reporting",
    template: "%s | FixMyCity",
  },
  description:
    "Report civic issues, explore community problems and follow progress towards resolution.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <Navbar />
        <main>{children}</main>

        <footer className="site-footer">
          <div className="container footer-content">
            <div>
              <div className="footer-brand">
                FixMyCity<span>.</span>
              </div>
              <div className="footer-note">
                Community-powered civic accountability.
              </div>
            </div>

            <div className="footer-links">
              <a href="/">Home</a>
              <a href="/map">Explore Map</a>
              <a href="/reports">Reports</a>
              <a href="/about">About</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
