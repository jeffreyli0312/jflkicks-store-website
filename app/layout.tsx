import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Suspense } from "react";
import Banner from "./components/Banner";
import Footer from "./components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "JLFKicks",
    template: "%s | JLFKicks",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased min-h-screen flex flex-col`}>
        <Suspense fallback={null}>
          <Banner />
        </Suspense>
        <main className="flex-1 dark">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
