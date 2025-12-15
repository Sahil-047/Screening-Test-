import { ProjectStatus, TaskStatus } from '../types'

interface StatusBadgeProps {
  status: ProjectStatus | TaskStatus
  type: 'project' | 'task'
}

const StatusBadge = ({ status, type }: StatusBadgeProps) => {
  const getClassName = () => {
    if (type === 'project') {
      switch (status) {
        case 'ACTIVE':
          return 'badge badge-active'
        case 'COMPLETED':
          return 'badge badge-completed'
        case 'ON_HOLD':
          return 'badge badge-on-hold'
        case 'ARCHIVED':
          return 'badge badge-archived'
        default:
          return 'badge'
      }
    } else {
      switch (status) {
        case 'TODO':
          return 'badge badge-todo'
        case 'IN_PROGRESS':
          return 'badge badge-in-progress'
        case 'DONE':
          return 'badge badge-done'
        default:
          return 'badge'
      }
    }
  }

  const getIcon = () => {
    if (type === 'project') {
      switch (status) {
        case 'ACTIVE':
          return '✨'
        case 'COMPLETED':
          return '✓'
        case 'ON_HOLD':
          return '⏸'
        case 'ARCHIVED':
          return '📦'
        default:
          return ''
      }
    } else {
      switch (status) {
        case 'TODO':
          return '○'
        case 'IN_PROGRESS':
          return '◐'
        case 'DONE':
          return '●'
        default:
          return ''
      }
    }
  }

  const getLabel = () => {
    return status.replace(/_/g, ' ')
  }

  return (
    <span className={`${getClassName()} transition-all duration-200 hover:scale-105`}>
      <span className="mr-1">{getIcon()}</span>
      {getLabel()}
    </span>
  )
}

export default StatusBadge
