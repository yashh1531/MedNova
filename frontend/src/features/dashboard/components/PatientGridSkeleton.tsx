import { LoadingSkeleton } from "@/components/LoadingSkeleton";

export function PatientGridSkeleton() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="rounded-xl border border-indigo-100 bg-white/70 p-5"
        >
          <div className="mb-5 flex items-center gap-3">
            <LoadingSkeleton className="h-11 w-11" />
            <div className="flex-1">
              <LoadingSkeleton className="mb-2 h-4 w-36" />
              <LoadingSkeleton className="h-3 w-24" />
            </div>
          </div>
          <LoadingSkeleton className="mb-5 h-2 w-full rounded-full" />
          <div className="grid grid-cols-2 gap-3">
            <LoadingSkeleton className="h-20" />
            <LoadingSkeleton className="h-20" />
            <LoadingSkeleton className="h-20" />
            <LoadingSkeleton className="h-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
