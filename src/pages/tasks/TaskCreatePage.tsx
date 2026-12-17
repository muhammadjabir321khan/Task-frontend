import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { QueryError } from '@/components/QueryError'
import { TaskForm } from '@/components/tasks/TaskForm'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card, CardBody } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProject } from '@/features/projects/hooks'
import { useCreateTask } from '@/features/tasks/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function TaskCreatePage() {
  usePageTitle('New task')
  const projectId = Number(useParams().projectId)
  // Loading the project also verifies ownership (403 for anyone else).
  const project = useProject(projectId)
  const createTask = useCreateTask(projectId)
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/projects' },
              { label: project.data?.name ?? '…', to: `/projects/${projectId}` },
              { label: 'New task' },
            ]}
          />
        }
        title="New task"
        description={project.data ? `Add a task to ${project.data.name}.` : undefined}
      />
      <Card>
        <CardBody className="p-6">
          {project.isPending ? (
            <FormSkeleton />
          ) : project.isError ? (
            <QueryError error={project.error} onRetry={() => project.refetch()} backTo="/projects" backLabel="Back to projects" />
          ) : (
            <TaskForm
              submitLabel="Create task"
              cancelTo={`/projects/${projectId}`}
              onSubmit={async (payload) => {
                const response = await createTask.mutateAsync(payload)
                toast.success(response.message ?? 'Task created successfully.')
                navigate(`/projects/${projectId}`)
              }}
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export function FormSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Loading form">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-24 w-full" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
        <Skeleton className="h-10" />
      </div>
    </div>
  )
}
