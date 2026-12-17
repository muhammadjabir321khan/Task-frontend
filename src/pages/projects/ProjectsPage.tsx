import { Eye, FolderKanban, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { ProjectProgress } from '@/components/projects/ProjectProgress'
import { QueryError } from '@/components/QueryError'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { Card } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Pagination } from '@/components/ui/Pagination'
import { SearchInput } from '@/components/ui/SearchInput'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table'
import { useDeleteProject, useProjects } from '@/features/projects/hooks'
import { useListParams } from '@/hooks/useListParams'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { Project } from '@/types/models'
import { formatDate, isOverdue } from '@/utils/format'
import { cn } from '@/lib/utils'

export function ProjectsPage() {
  usePageTitle('Projects')
  const { page, search, update } = useListParams()
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useProjects({ page, search: search || undefined })
  const deleteProject = useDeleteProject()
  const [toDelete, setToDelete] = useState<Project | null>(null)

  const confirmDelete = async () => {
    if (!toDelete) return
    try {
      const response = await deleteProject.mutateAsync(toDelete.id)
      toast.success(response.message ?? 'Project deleted successfully.')
      setToDelete(null)
      // Step back if we just removed the last row of the last page.
      if (data && data.data.length === 1 && page > 1) update({ page: page - 1 })
    } catch {
      // Error toast handled globally.
    }
  }

  return (
    <>
      <PageHeader
        title="Projects"
        description="Projects you own. Only you can see and manage them."
        actions={
          <Link to="/projects/new" className={buttonVariants()}>
            <Plus /> New project
          </Link>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput value={search} onChange={(value) => update({ search: value })} placeholder="Search projects…" label="Search projects" />
        </div>

        {isPending ? (
          <TableSkeleton rows={6} columns={5} />
        ) : isError ? (
          <QueryError error={error} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          search ? (
            <EmptyState icon={FolderKanban} title="No matching projects" description={`No project name contains “${search}”.`} />
          ) : (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Create your first project to start organizing tasks."
              action={
                <Link to="/projects/new" className={buttonVariants()}>
                  <Plus /> New project
                </Link>
              }
            />
          )
        ) : (
          <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
            <Table>
              <THead>
                <tr>
                  <TH>Project</TH>
                  <TH>Deadline</TH>
                  <TH>Tasks</TH>
                  <TH>Created</TH>
                  <TH className="text-right">Actions</TH>
                </tr>
              </THead>
              <TBody>
                {data.data.map((project) => (
                  <TR key={project.id}>
                    <TD className="max-w-sm">
                      <Link to={`/projects/${project.id}`} className="font-medium text-slate-900 hover:text-brand-600">
                        {project.name}
                      </Link>
                      <p className="mt-0.5 truncate text-xs text-slate-500" title={project.description ?? undefined}>
                        {project.description || 'No description'}
                      </p>
                    </TD>
                    <TD className={cn('whitespace-nowrap', isOverdue(project.deadline) && 'font-medium text-red-600')}>
                      {formatDate(project.deadline)}
                    </TD>
                    <TD>
                      <ProjectProgress completed={project.completed_tasks_count} total={project.tasks_count} />
                    </TD>
                    <TD className="whitespace-nowrap text-slate-500">{formatDate(project.created_at)}</TD>
                    <TD className="text-right">
                      <div className="flex justify-end gap-1">
                        <Link to={`/projects/${project.id}`} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600" aria-label={`View ${project.name}`} title="View">
                          <Eye className="size-4" />
                        </Link>
                        <Link to={`/projects/${project.id}/edit`} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-brand-600" aria-label={`Edit ${project.name}`} title="Edit">
                          <Pencil className="size-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setToDelete(project)}
                          className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label={`Delete ${project.name}`}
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
            <Pagination meta={data.meta} onPageChange={(p) => update({ page: p })} disabled={isPlaceholderData} />
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        title="Delete project?"
        description={
          <>
            <strong className="font-semibold text-slate-900">{toDelete?.name}</strong> and all of its{' '}
            {toDelete?.tasks_count ?? 0} task(s) will be permanently deleted. This cannot be undone.
          </>
        }
        confirmLabel="Delete project"
        loading={deleteProject.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
