import { useState } from 'react'
import { useQuery, useMutation } from '@apollo/client'
import { GET_ALL_PROJECTS, GET_PROJECT_STATS } from '../graphql/queries'
import { DELETE_PROJECT } from '../graphql/mutations'
import { Project, ProjectStatus } from '../types'
import ProjectCard from '../components/ProjectCard'
import ProjectForm from '../components/ProjectForm'
import Modal from '../components/Modal'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import toast from 'react-hot-toast'

const Dashboard = () => {
  const organizationSlug = localStorage.getItem('organizationSlug') || 'acme-corp'
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'ALL'>('ALL')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | undefined>()

  const { data, loading, error } = useQuery(GET_ALL_PROJECTS, {
    variables: {
      organizationSlug,
      status: statusFilter === 'ALL' ? null : statusFilter,
    },
  })

  const { data: statsData } = useQuery(GET_PROJECT_STATS, {
    variables: { organizationSlug },
  })

  const [deleteProject] = useMutation(DELETE_PROJECT, {
    refetchQueries: [
      { query: GET_ALL_PROJECTS, variables: { organizationSlug } },
      { query: GET_PROJECT_STATS, variables: { organizationSlug } },
    ],
  })

  const handleCreateProject = () => {
    setEditingProject(undefined)
    setIsModalOpen(true)
  }

  const handleEditProject = (project: Project) => {
    setEditingProject(project)
    setIsModalOpen(true)
  }

  const handleDeleteProject = async (projectId: string) => {
    try {
      const result = await deleteProject({ variables: { id: projectId } })
      if (result.data?.deleteProject?.success) {
        toast.success('Project deleted successfully!')
      } else {
        toast.error(result.data?.deleteProject?.errors?.[0] || 'Failed to delete project')
      }
    } catch (error) {
      toast.error('An error occurred')
      console.error(error)
    }
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingProject(undefined)
  }

  const stats = statsData?.projectStats

  if (loading && !data) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error.message} />

  const projects: Project[] = data?.allProjects || []

  const statCards = stats ? [
    { label: 'Total Projects', value: stats.totalProjects, color: 'from-blue-500 to-blue-600', icon: '📊' },
    { label: 'Active', value: stats.activeProjects, color: 'from-green-500 to-emerald-600', icon: '✨' },
    { label: 'Total Tasks', value: stats.totalTasks, color: 'from-purple-500 to-purple-600', icon: '📝' },
    { label: 'Completion', value: `${stats.overallCompletionRate.toFixed(0)}%`, color: 'from-orange-500 to-pink-600', icon: '🎯' },
  ] : []

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-notion-text mb-2 tracking-tight">
          Project Dashboard
        </h1>
        <p className="text-notion-text-secondary text-lg">
          Manage your projects and track progress across your organization
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 text-white shadow-notion-card hover:shadow-notion-card-hover transition-all duration-300 hover:-translate-y-1 cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium opacity-90">{stat.label}</div>
                <span className="text-2xl">{stat.icon}</span>
              </div>
              <div className="text-3xl font-bold">{stat.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <label className="text-sm font-medium text-notion-text">Filter by status:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'ALL')}
            className="px-4 py-2 border border-notion-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-notion-accent bg-notion-bg transition-all duration-200"
          >
            <option value="ALL">All Projects</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="ON_HOLD">On Hold</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        <button
          onClick={handleCreateProject}
          className="btn btn-primary flex items-center space-x-2 shadow-notion hover:shadow-notion-hover transition-all duration-200 hover:scale-105 active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>New Project</span>
        </button>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="mx-auto h-24 w-24 text-notion-text-tertiary mb-6">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-notion-text mb-2">No projects yet</h3>
          <p className="text-notion-text-secondary mb-8 max-w-md mx-auto">
            Get started by creating your first project. Organize your work and track progress all in one place.
          </p>
          <button
            onClick={handleCreateProject}
            className="btn btn-primary hover:scale-105 active:scale-95 transition-transform duration-200"
          >
            Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEditProject}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      )}

      {/* Modal for Create/Edit Project */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
      >
        <ProjectForm
          organizationSlug={organizationSlug}
          project={editingProject}
          onSuccess={handleModalClose}
          onCancel={handleModalClose}
        />
      </Modal>
    </div>
  )
}

export default Dashboard
