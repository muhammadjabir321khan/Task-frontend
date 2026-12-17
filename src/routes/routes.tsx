import { lazy, type ComponentType } from 'react'
import { Navigate, type RouteObject } from 'react-router'
import { AppLayout } from '@/components/layouts/AppLayout'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { GuestRoute, ProtectedRoute, RootSuspense } from './guards'

// Pages are code-split; each loads on first navigation.
const page = <T extends Record<string, ComponentType>>(loader: () => Promise<T>, name: keyof T) =>
  lazy(() => loader().then((m) => ({ default: m[name] })))

const LoginPage = page(() => import('@/pages/auth/LoginPage'), 'LoginPage')
const RegisterPage = page(() => import('@/pages/auth/RegisterPage'), 'RegisterPage')
const DashboardPage = page(() => import('@/pages/DashboardPage'), 'DashboardPage')
const ProjectsPage = page(() => import('@/pages/projects/ProjectsPage'), 'ProjectsPage')
const ProjectCreatePage = page(() => import('@/pages/projects/ProjectCreatePage'), 'ProjectCreatePage')
const ProjectDetailsPage = page(() => import('@/pages/projects/ProjectDetailsPage'), 'ProjectDetailsPage')
const ProjectEditPage = page(() => import('@/pages/projects/ProjectEditPage'), 'ProjectEditPage')
const TaskCreatePage = page(() => import('@/pages/tasks/TaskCreatePage'), 'TaskCreatePage')
const TaskEditPage = page(() => import('@/pages/tasks/TaskEditPage'), 'TaskEditPage')
const MyTasksPage = page(() => import('@/pages/MyTasksPage'), 'MyTasksPage')
const TagsPage = page(() => import('@/pages/tags/TagsPage'), 'TagsPage')
const TagCreatePage = page(() => import('@/pages/tags/TagCreatePage'), 'TagCreatePage')
const TagEditPage = page(() => import('@/pages/tags/TagEditPage'), 'TagEditPage')
const ForbiddenPage = page(() => import('@/pages/errors/ForbiddenPage'), 'ForbiddenPage')

export const routes: RouteObject[] = [
  {
    element: <RootSuspense />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <Navigate to="/dashboard" replace /> },
              { path: '/dashboard', element: <DashboardPage /> },
              { path: '/projects', element: <ProjectsPage /> },
              { path: '/projects/new', element: <ProjectCreatePage /> },
              { path: '/projects/:projectId', element: <ProjectDetailsPage /> },
              { path: '/projects/:projectId/edit', element: <ProjectEditPage /> },
              { path: '/projects/:projectId/tasks/new', element: <TaskCreatePage /> },
              { path: '/projects/:projectId/tasks/:taskId/edit', element: <TaskEditPage /> },
              { path: '/my-tasks', element: <MyTasksPage /> },
              { path: '/tags', element: <TagsPage /> },
              { path: '/tags/new', element: <TagCreatePage /> },
              { path: '/tags/:tagId/edit', element: <TagEditPage /> },
            ],
          },
        ],
      },
      { path: '/403', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
