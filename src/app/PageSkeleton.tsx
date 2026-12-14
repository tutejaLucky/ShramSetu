import { Skeleton } from '@/components/ui/skeleton';

/** Shown while a page's code loads. Matches the page layout so nothing jumps. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="mb-6 flex items-center gap-3.5">
        <Skeleton className="h-12 w-12 rounded-2xl" />
        <div className="space-y-2"><Skeleton className="h-6 w-52" /><Skeleton className="h-4 w-72" /></div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[118px] rounded-xl" />)}
      </div>
      <Skeleton className="mt-6 h-80 rounded-xl" />
    </div>
  );
}
