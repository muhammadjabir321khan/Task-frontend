import { Pencil, Plus, Tags as TagsIcon, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { QueryError } from '@/components/QueryError'
import { Badge } from '@/components/ui/Badge'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table'
import { useDeleteTag, useTags } from '@/features/tags/hooks'
import { useListParams } from '@/hooks/useListParams'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/lib/utils'
import type { Tag } from '@/types/models'
import { formatDate } from '@/utils/format'

export function TagsPage() {
  usePageTitle('Tags')
  const { page, search, update } = useListParams()
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useTags({ page, search: search || undefined })
  const deleteTag = useDeleteTag()
  const [toDelete, setToDelete] = useState<Tag | null>(null)

  const confirmDelete = async () => {
    if (!toDelete) return
    try {
      const response = await deleteTag.mutateAsync(toDelete.id)
      toast.success(response.message ?? 'Tag deleted successfully.')
      setToDelete(null)
      if (data && data.data.length === 1 && page > 1) update({ page: page - 1 })
    } catch {
      // Error toast handled globally.
    }
  }

  return (
    <>
      <PageHeader
        title="Tags"
        description="Shared labels for organizing tasks. Any team member can manage tags."
        actions={
          <Link to="/tags/new" className={buttonVariants()}>
            <Plus /> New tag
          </Link>
        }
      />

      <Card>
        <div className="border-b border-slate-100 p-4">
          <SearchInput value={search} onChange={(value) => update({ search: value })} placeholder="Search tags…" label="Search tags" />
        </div>

        {isPending ? (
          <TableSkeleton rows={6} columns={3} />
        ) : isError ? (
          <QueryError error={error} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          <EmptyState
            icon={TagsIcon}
            title={search ? 'No matching tags' : 'No tags yet'}
            description={search ? `No tag contains “${search}”.` : 'Create tags such as “Bug” or “Frontend” to label tasks.'}
            action={
              !search && (
                <Link to="/tags/new" className={buttonVariants()}>
                  <Plus /> New tag
                </Link>
              )
            }
          />
        ) : (
          <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
            <Table className="min-w-[480px]">
              <THead>
                <tr>
                  <TH>Name</TH>
                  <TH>Used in</TH>
                  <TH>Created</TH>
                  <TH className="text-right">Actions</TH>
                </tr>
              </THead>
              <TBody>
                {data.data.map((tag) => (
                  <TR key={tag.id}>
                    <TD>
                      <Badge tone="violet">#{tag.name}</Badge>
                    </TD>
                    <TD className="text-slate-600">
                      {tag.tasks_count ?? 0} task{tag.tasks_count === 1 ? '' : 's'}
                    </TD>
                    <TD className="whitespace-nowrap text-slate-500">{formatDate(tag.created_at)}</TD>
                    <TD className="text-right">
                      <div className="flex justify-end gap-1">
                        <Link to={`/tags/${tag.id}/edit`} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600" aria-label={`Edit ${tag.name}`} title="Edit">
                          <Pencil className="size-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(tag)}
                          className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${tag.name}`}
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
            <Pagination meta={data.meta} onPageChange={(n) => update({ page: n })} disabled={isPlaceholderData} />
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete tag?"
        description={
          <>
            <strong className="font-semibold text-slate-900">#{toDelete?.name}</strong> will be removed from{' '}
            {toDelete?.tasks_count ?? 0} task(s) and then deleted. The tasks themselves are not affected.
          </>
        }
        confirmLabel="Delete tag"
        loading={deleteTag.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
