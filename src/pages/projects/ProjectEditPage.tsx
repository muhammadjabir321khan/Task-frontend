import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { QueryError } from '@/components/QueryError'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card, CardBody } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProject, useUpdateProject } from '@/features/projects/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function ProjectEditPage() {
  const projectId = Number(useParams().projectId)
  const { data: project, isPending, isError, error, refetch } = useProject(projectId)
  const updateProject = useUpdateProject(projectId)
  const navigate = useNavigate()
  usePageTitle(project ? `Edit ${project.name}` : 'Edit project')

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        breadcrumb={
          <Breadcrumb
            items={[
              { label: 'Projects', to: '/projects' },
              { label: project?.name ?? '…', to: project ? `/projects/${project.id}` : undefined },
              { label: 'Edit' },
            ]}
          />
        }
        title="Edit project"
      />
      <Card>
        <CardBody className="p-6">
          {isPending ? (
            <div className="space-y-5">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-10 w-48" />
            </div>
          ) : isError ? (
            <QueryError error={error} onRetry={() => refetch()} backTo="/projects" backLabel="Back to projects" />
          ) : (
            <ProjectForm
              project={project}
              submitLabel="Save changes"
              cancelTo={`/projects/${project.id}`}
              onSubmit={async (payload) => {
                const response = await updateProject.mutateAsync(payload)
                toast.success(response.message ?? 'Project updated successfully.')
                navigate(`/projects/${project.id}`)
              }}
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
