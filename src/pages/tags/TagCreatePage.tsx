import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { TagForm } from '@/components/tags/TagForm'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card, CardBody } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { useCreateTag } from '@/features/tags/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function TagCreatePage() {
  usePageTitle('New tag')
  const createTag = useCreateTag()
  const navigate = useNavigate()

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader breadcrumb={<Breadcrumb items={[{ label: 'Tags', to: '/tags' }, { label: 'New tag' }]} />} title="New tag" />
      <Card>
        <CardBody className="p-6">
          <TagForm
            submitLabel="Create tag"
            onSubmit={async (payload) => {
              const response = await createTag.mutateAsync(payload)
              toast.success(response.message ?? 'Tag created successfully.')
              navigate('/tags')
            }}
          />
        </CardBody>
      </Card>
    </div>
  )
}
