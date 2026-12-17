import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { QueryError } from '@/components/QueryError'
import { TagForm } from '@/components/tags/TagForm'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Card, CardBody } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useTag, useUpdateTag } from '@/features/tags/hooks'
import { usePageTitle } from '@/hooks/usePageTitle'

export function TagEditPage() {
  const tagId = Number(useParams().tagId)
  const { data: tag, isPending, isError, error, refetch } = useTag(tagId)
  const updateTag = useUpdateTag(tagId)
  const navigate = useNavigate()
  usePageTitle(tag ? `Edit #${tag.name}` : 'Edit tag')

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader breadcrumb={<Breadcrumb items={[{ label: 'Tags', to: '/tags' }, { label: 'Edit tag' }]} />} title="Edit tag" />
      <Card>
        <CardBody className="p-6">
          {isPending ? (
            <Skeleton className="h-10 w-full" />
          ) : isError ? (
            <QueryError error={error} onRetry={() => refetch()} backTo="/tags" backLabel="Back to tags" />
          ) : (
            <TagForm
              tag={tag}
              submitLabel="Save changes"
              onSubmit={async (payload) => {
                const response = await updateTag.mutateAsync(payload)
                toast.success(response.message ?? 'Tag updated successfully.')
                navigate('/tags')
              }}
            />
          )}
        </CardBody>
      </Card>
    </div>
  )
}
