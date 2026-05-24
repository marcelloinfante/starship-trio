import type { ReactNode } from "react";

import { StarshipSharedLayout } from "./_components/starship-shared-layout";

type CatalogLayoutProps = {
  children: ReactNode;
};

export default function CatalogLayout({ children }: CatalogLayoutProps) {
  return <StarshipSharedLayout>{children}</StarshipSharedLayout>;
}
