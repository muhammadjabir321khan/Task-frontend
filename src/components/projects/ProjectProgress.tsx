import { percentage } from '@/utils/format'

export function ProjectProgress({ completed = 0, total = 0 }: { completed?: number; total?: number }) {
  const pct = percentage(completed, total)

  return (
    <div className="min-w-[8rem]">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-medium text-slate-700">
          {completed}/{total} done
        </span>
        <span className="text-slate-400">{pct}%</span>
      </div>
      <div
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${completed} of ${total} tasks completed`}
      >
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
