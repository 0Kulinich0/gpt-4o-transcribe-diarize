import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Мій блог",
  description: "Особистий блог — думки, дослідження та подкасти",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className={`${geist.className} antialiased bg-neutral-950`}>
        {children}
      </body>
    </html>
  );
}
