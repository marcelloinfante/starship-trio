import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";

import { StarshipProvider } from "@/src/contexts/staship/context";

export const metadata: Metadata = {
  title: "Starship Trio",
  description:
    "Catalog of starships with search, pagination, and persisted favorites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-US" className="h-full antialiased suppressHydrationWarning">
      <body className="min-h-full flex flex-col font-sans">
        <Suspense fallback={null}>
          <StarshipProvider>{children}</StarshipProvider>
        </Suspense>
      </body>
    </html>
  );
}
