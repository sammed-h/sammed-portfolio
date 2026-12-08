import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sammed Hunchimare — Front-End Developer",
  description:
    "Interactive developer portfolio of Sammed Hunchimare — Front-End Developer specializing in React.js, Next.js, TypeScript, and performance-driven digital interfaces.",
  keywords: [
    "Sammed Hunchimare",
    "Frontend Developer",
    "React.js",
    "Next.js",
    "TypeScript",
    "Bengaluru",
    "Portfolio",
  ],
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} dark`}
    >
      <body className="bg-black text-white antialiased selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}

