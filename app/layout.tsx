import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { PopupAdScript } from "@/components/PopupAdScript";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AN TOONS — Stream Anime Online in HD & Hindi Dub",
  description: "Ultra-fast, Netflix-style anime streaming platform. Watch Trending Anime, Latest Episodes, and Hindi Dubbed Anime in 1080p HD.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#09090b] text-zinc-100">
        {children}
        <PopupAdScript />
      </body>
    </html>
  );
}

