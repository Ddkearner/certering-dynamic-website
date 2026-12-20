interface SkeletonBoxProps {
  className?: string;
  label?: string;
}

export function SkeletonBox({ className = 'h-64 w-full', label }: SkeletonBoxProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#ECE7DE] bg-[#F8F6F1] ${className}`}
      aria-label={label || 'Content placeholder'}
    >
      <div className="h-full w-full animate-pulse bg-gradient-to-r from-[#F8F6F1] via-[#F2EDE4] to-[#F8F6F1]" />
      {label && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center">
          <span className="rounded-full border border-[#E5DEC9] bg-white/85 px-3 py-1 text-[11px] font-medium text-[#6B7280]">
            {label}
          </span>
        </div>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4">
      <div className="h-40 w-full animate-pulse rounded-xl bg-[#F3EFE6]" />
      <div className="space-y-2.5">
        <div className="h-4 w-2/3 animate-pulse rounded bg-[#F3EFE6]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#F7F4EE]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[#F7F4EE]" />
      </div>
    </div>
  );
}
