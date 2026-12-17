import type { Ref, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'
import { fieldClasses } from './Input'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>
}

export function Textarea({ className, rows = 4, ...props }: TextareaProps) {
  return <textarea rows={rows} className={cn(fieldClasses, 'py-2', className)} {...props} />
}
