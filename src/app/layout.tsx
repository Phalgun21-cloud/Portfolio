import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/providers/LenisProvider";
import GsapProvider from "@/components/providers/GsapProvider";
import CustomCursor from "@/components/ui/CustomCursor";
import AnimatedBackground from "@/components/layout/AnimatedBackground";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-heading",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Premium Portfolio | Software Engineer",
  description: "A premium personal portfolio for a software engineer and AI developer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-foreground bg-background">
        <AnimatedBackground />
        <CustomCursor />
        <GsapProvider>
          <LenisProvider>{children}</LenisProvider>
        </GsapProvider>
      </body>
    </html>
  );
}
