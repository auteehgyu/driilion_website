import type { Metadata } from "next";
import { Bungee, Figtree } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const bungee = Bungee({ variable: "--font-bungee", weight: "400", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Drillion: a daily word dig",
  description: "Dig for the hidden five-letter word. A new puzzle every day, unlimited practice, themed packs and Digger Party races.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bungee.variable} ${figtree.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
