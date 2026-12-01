import type { Metadata } from "next";
import { Pixelify_Sans, Silkscreen } from "next/font/google";
import Shell from "@/components/Shell";
import "./globals.css";

const silkscreen = Silkscreen({ variable: "--font-pixel", weight: "400", subsets: ["latin"] });
const pixelify = Pixelify_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Drillion: a daily word dig",
  description: "Dig for the hidden five-letter word. A new puzzle every day, unlimited practice, themed packs and Digger Party races.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${silkscreen.variable} ${pixelify.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
