import { useEffect, type ReactNode } from "react";

import { Card } from "@/src/components";

type NamedRecord = {
  name: string;
};

type StatusCardProps = {
  children: ReactNode;
};

type StarshipGridProps<Item extends NamedRecord> = {
  items: Item[];
  resultsId: string;
  renderItem: (item: Item) => ReactNode;
};

export function useResetOnUnmount(reset: () => void) {
  useEffect(() => reset, [reset]);
}

export function PageStatusCard({ children }: StatusCardProps) {
  return (
    <Card padding="lg" className="text-center text-muted" role="status">
      {children}
    </Card>
  );
}

export function StarshipGrid<Item extends NamedRecord>({
  items,
  resultsId,
  renderItem,
}: StarshipGridProps<Item>) {
  return (
    <ul id={resultsId} className="grid gap-4 md:grid-cols-2" role="list">
      {items.map((item) => (
        <li key={item.name} className="h-full">
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}
