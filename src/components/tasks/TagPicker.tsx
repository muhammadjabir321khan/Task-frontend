import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/lib/utils'
import type { Tag } from '@/types/models'

interface TagPickerProps {
  tags: Tag[] | undefined
  loading: boolean
  value: number[]
  onChange: (value: number[]) => void
  invalid?: boolean
}

/** Multi-select of tags rendered as toggleable chips (checkbox semantics). */
export function TagPicker({ tags, loading, value, onChange, invalid }: TagPickerProps) {
  if (loading) {
    return (
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-7 w-20 rounded-full" />)}
      </div>
    )
  }

  if (!tags?.length) {
    return (
      <p className="text-sm text-slate-500">
        No tags yet.{' '}
        <Link to="/tags/new" className="font-medium text-brand-600 hover:underline">
          Create a tag
        </Link>
      </p>
    )
  }

  const toggle = (id: number) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])

  return (
    <div id="tags" role="group" aria-label="Tags" aria-invalid={invalid || undefined} className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const selected = value.includes(tag.id)
        return (
          <button
            key={tag.id}
            type="button"
            role="checkbox"
            aria-checked={selected}
            onClick={() => toggle(tag.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-500/40',
              selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-brand-400 hover:text-brand-700',
            )}
          >
            {selected && <Check className="size-3.5" aria-hidden />}#{tag.name}
          </button>
        )
      })}
    </div>
  )
}
