import { Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Project } from '../types'
import StatusBadge from './StatusBadge'

interface ProjectCardProps {
  project: Project
  onEdit: (project: Project) => void
  onDelete: (projectId: string) => void
}

const ProjectCard = ({ project, onEdit, onDelete }: ProjectCardProps) => {
  const completionPercentage = project.completionRate || 0

  return (
    <div className="card card-hover h-full flex flex-col transition-all duration-200 hover:-translate-y-1">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <Link to={`/project/${project.id}`} className="flex-1 group">
          <h3 className="text-lg font-semibold text-notion-text group-hover:text-notion-accent transition-colors duration-200">
            {project.name}
          </h3>
        </Link>
        <StatusBadge status={project.status} type="project" />
      </div>

      {/* Description */}
      <p className="text-notion-text-secondary text-sm mb-6 line-clamp-2 leading-relaxed">
        {project.description || 'No description provided'}
      </p>

      {/* Progress Section */}
      <div className="space-y-4 mb-6 flex-1">
        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm text-notion-text-secondary mb-2">
            <span className="font-medium">Progress</span>
            <span className="font-semibold">
              {completionPercentage.toFixed(0)}%
            </span>
          </div>
          <div className="progress-bar relative overflow-hidden">
            <div
              className="progress-bar-fill"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-sm pt-2">
          <div className="flex items-center text-notion-text-secondary bg-notion-bg-hover px-3 py-1.5 rounded-md hover:bg-gray-200 transition-colors duration-200">
            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <span className="font-medium">{project.completedTasks}/{project.taskCount}</span>
            <span className="ml-1 text-notion-text-tertiary">tasks</span>
          </div>

          {project.dueDate && (
            <div
              className={`flex items-center px-3 py-1.5 rounded-md transition-colors duration-200 ${
                project.isOverdue
                  ? 'text-red-600 bg-red-50 hover:bg-red-100'
                  : 'text-notion-text-secondary bg-notion-bg-hover hover:bg-gray-200'
              }`}
            >
              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-medium">{format(new Date(project.dueDate), 'MMM d')}</span>
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end space-x-1 pt-4 border-t border-notion-border">
        <button
          onClick={() => onEdit(project)}
          className="px-4 py-2 text-sm text-notion-text hover:text-notion-accent hover:bg-notion-bg-hover font-medium rounded-md transition-all duration-200 active:scale-95"
        >
          Edit
        </button>
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to delete this project?')) {
              onDelete(project.id)
            }
          }}
          className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 font-medium rounded-md transition-all duration-200 active:scale-95"
        >
          Delete
        </button>
      </div>
    </div>
  )
}

export default ProjectCard
