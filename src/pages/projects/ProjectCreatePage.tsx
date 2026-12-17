import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ProjectForm } from '@/components/projects/ProjectForm'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card, CardBody } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { useCreateProject } from '@/features/projects/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function ProjectCreatePage() {
  usePageTitle('New project')
  const createProject = useCreateProject()
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        breadcrumb={<Breadcrumb items={[{ label: 'Projects', to: '/projects' }, { label: 'New project' }]} />}
        title="New project"
        description="Give your project a name, an optional description and deadline."
      />
      <Card>
        <CardBody className="p-6">
          <ProjectForm
            submitLabel="Create project"
            cancelTo="/projects"
            onSubmit={async (payload) => {
              const response = await createProject.mutateAsync(payload)
              toast.success(response.message ?? 'Project created successfully.')
              navigate(`/projects/${response.data.id}`)
            }}
          />
        </CardBody>
      </Card>
    </div>
  )
}
