import { Link } from 'react-router'
import { Button } from '@/components/ui/Button'
import { buttonVariants } from '@/components/ui/buttonVariants'

interface FormActionsProps {
  submitLabel: string
  cancelTo: string
  submitting: boolean
}

export function FormActions({ submitLabel, cancelTo, submitting }: FormActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
      <Link to={cancelTo} className={buttonVariants({ variant: 'outline' })} aria-disabled={submitting}>
        Cancel
      </Link>
      <Button type="submit" loading={submitting}>
        {submitting ? 'Saving…' : submitLabel}
      </Button>
    </div>
  )
}
