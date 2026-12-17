import { ShieldX } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { QueryError } from '@/components/QueryError'
import { TaskForm } from '@/components/tasks/TaskForm'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { Card, CardBody } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { useTask, useUpdateTask } from '@/features/tasks/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'
import { FormSkeleton } from './TaskCreatePage'

export function TaskEditPage() {
  const params = useParams()
  const projectId = Number(params.projectId)
  const taskId = Number(params.taskId)
  const task = useTask(projectId, taskId)
  const updateTask = useUpdateTask(projectId, taskId)
  const navigate = useNavigate()
  usePageTitle(task.data ? `Edit ${task.data.title}` : 'Edit task')

  const projectName = task.data?.project?.name

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/projects' },
              { label: projectName ?? '…', to: task.data?.can.update ? `/projects/${projectId}` : undefined },
              { label: 'Edit task' },
            ]}
          />
        }
        title="Edit task"
      />
      <Card>
        <CardBody className="p-6">
          {task.isPending ? (
            <FormSkeleton />
          ) : task.isError ? (
            <QueryError error={task.error} onRetry={() => task.refetch()} backTo="/projects" backLabel="Back to projects" />
          ) : !task.data.can.update ? (
            // Assignees may view the task but only change its status (from My Tasks).
            <EmptyState
              icon={ShieldX}
              title="Only the project owner can edit this task"
              description="As the assignee you can update the task status from My Tasks."
              action={
                <Link to="/my-tasks" className={buttonVariants({ variant: 'outline' })}>
                  Go to My Tasks
                </Link>
              }
            />
          ) : (
            <TaskForm
              task={task.data}
              submitLabel="Save changes"
              cancelTo={`/projects/${projectId}`}
              onSubmit={async (payload) => {
                const response = await updateTask.mutateAsync(payload)
                toast.success(response.message ?? 'Task updated successfully.')
                navigate(`/projects/${projectId}`)
              }}
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
