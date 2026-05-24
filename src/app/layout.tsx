import type { Metadata } from "next";
import "./globals.css";

import { StarshipProvider } from "@/src/contexts/staship/context";

export const metadata: Metadata = {
  title: "Starship Trio",
  description:
    "Catalogo de starships com busca, paginacao e favoritos persistidos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">
        <StarshipProvider>{children}</StarshipProvider>
      </body>
    </html>
  );
}
