import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "README Auto-Generator",
  description: "Generate professional README.md files instantly using AI",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
