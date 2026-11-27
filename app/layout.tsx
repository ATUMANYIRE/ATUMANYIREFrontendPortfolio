import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LivePreview from "@/components/LivePreview";
import { PROFILE } from "@/data/projects";
import "./globals.css";

// one variable family does every job: wide and heavy for headlines, normal for reading
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const title = `${PROFILE.name} · ${PROFILE.role}`;
const description = `${PROFILE.name} is a frontend developer in ${PROFILE.city} building websites and web apps with React, Next.js and TypeScript.`;

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };
export const viewport: Viewport = { themeColor: "#e4281b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={archivo.variable}>
      <body id="top">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <LivePreview />
      </body>
    </html>
  );
}
