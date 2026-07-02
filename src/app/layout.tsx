import React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AlgoMentor - AI-Powered DSA Tutor",
  description:
    "An interactive, educational platform to master Data Structures and Algorithms with AI-guided explanations, dry runs, and multi-language solutions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full">
      <body className={`${inter.className} flex min-h-full flex-col bg-background text-foreground antialiased`}>
        <Providers>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          
          {/* Subtle footer */}
          <footer className="border-t border-white/5 py-6 text-center text-xs text-zinc-500 bg-background/25">
            <p>&copy; {new Date().getFullYear()} AlgoMentor. All rights reserved. Empowering DSA Mastery with AI.</p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
