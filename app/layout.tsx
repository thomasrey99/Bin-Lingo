import type { Metadata } from "next";
import { Share_Tech_Mono, VT323 } from "next/font/google";
import "./globals.css";

const mono = Share_Tech_Mono({ weight: "400", subsets: ["latin"], variable: "--font-mono" });
const display = VT323({ weight: "400", subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "BinLingo",
  description: "Traductor de texto a binario y viceversa",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${mono.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}