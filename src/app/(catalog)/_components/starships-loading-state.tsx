import { Card } from "@/src/components";

function LoadingCard() {
  return (
    <Card padding="md" className="animate-pulse">
      <div className="flex flex-col gap-5 md:flex-row">
        <div className="order-2 flex-1 space-y-3 md:order-1">
          <div className="h-7 w-2/3 rounded bg-surface-raised" />
          <div className="h-4 w-3/4 rounded bg-surface-raised" />
          <div className="h-4 w-24 rounded bg-surface-raised" />
          <div className="h-4 w-40 rounded bg-surface-raised" />
        </div>
        <div className="order-1 aspect-16/10 rounded-[10px] bg-surface-raised md:order-2 md:w-36" />
      </div>
    </Card>
  );
}

export function StarshipsLoadingState() {
  return (
    <section aria-label="Starships" aria-busy="true">
      <div role="status" aria-live="polite">
        <span className="sr-only">Loading starships.</span>
        <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <LoadingCard key={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
