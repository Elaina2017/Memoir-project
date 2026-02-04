'use client'

export default function EssayPending() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
      <div
        className="text-xl mb-8 animate-pulse"
        style={{ fontFamily: 'var(--font-ridi)' }}
      >
        글을 집필 중입니다...
      </div>

      {/* Skeleton lines */}
      <div className="w-full max-w-md space-y-4">
        <div className="h-3 bg-foreground/10 rounded-full w-3/4 animate-pulse" />
        <div className="h-3 bg-foreground/10 rounded-full w-full animate-pulse" style={{ animationDelay: '0.15s' }} />
        <div className="h-3 bg-foreground/10 rounded-full w-5/6 animate-pulse" style={{ animationDelay: '0.3s' }} />
        <div className="h-3 bg-foreground/10 rounded-full w-2/3 animate-pulse" style={{ animationDelay: '0.45s' }} />
        <div className="h-3 bg-foreground/10 rounded-full w-4/5 animate-pulse" style={{ animationDelay: '0.6s' }} />
        <div className="h-3 bg-foreground/10 rounded-full w-1/2 animate-pulse" style={{ animationDelay: '0.75s' }} />
      </div>
    </div>
  )
}
