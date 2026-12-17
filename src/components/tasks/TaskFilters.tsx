import { Select } from '@/components/ui/Select'
import { PRIORITY_LABELS, STATUS_LABELS, TASK_PRIORITIES, TASK_STATUSES } from '@/types/models'

interface TaskFilterSelectProps {
  value: string
  onChange: (value: string) => void
}

export function StatusFilter({ value, onChange }: TaskFilterSelectProps) {
  return (
    <Select aria-label="Filter by status" value={value} onChange={(e) => onChange(e.target.value)} className="sm:w-40">
      <option value="">All statuses</option>
      {TASK_STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABELS[s]}
        </option>
      ))}
    </Select>
  )
}

export function PriorityFilter({ value, onChange }: TaskFilterSelectProps) {
  return (
    <Select aria-label="Filter by priority" value={value} onChange={(e) => onChange(e.target.value)} className="sm:w-40">
      <option value="">All priorities</option>
      {TASK_PRIORITIES.map((p) => (
        <option key={p} value={p}>
          {PRIORITY_LABELS[p]}
        </option>
      ))}
    </Select>
  )
}
