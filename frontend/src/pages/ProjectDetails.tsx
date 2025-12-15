import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation } from '@apollo/client'
import { format } from 'date-fns'
import { GET_PROJECT, GET_ALL_TASKS, GET_TASK } from '../graphql/queries'
import { DELETE_TASK, CREATE_TASK_COMMENT, UPDATE_TASK } from '../graphql/mutations'
import { Task, TaskStatus } from '../types'
import TaskForm from '../components/TaskForm'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import toast from 'react-hot-toast'

const ProjectDetails = () => {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'ALL'>('ALL')
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [selectedTaskId, setSelectedTaskId] = useState<string>('')
  const [commentText, setCommentText] = useState('')
  const [authorEmail, setAuthorEmail] = useState('')

  const { data: projectData, loading: projectLoading, error: projectError } = useQuery(GET_PROJECT, {
    variables: { id: projectId },
  })

  const { data: tasksData, loading: tasksLoading } = useQuery(GET_ALL_TASKS, {
    variables: {
      projectId: projectId!,
      status: statusFilter === 'ALL' ? null : statusFilter,
    },
    skip: !projectId,
  })

  const { data: taskDetailsData } = useQuery(GET_TASK, {
    variables: { id: selectedTaskId },
    skip: !selectedTaskId,
  })

  const [deleteTask] = useMutation(DELETE_TASK, {
    refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
  })

  const [updateTaskStatus] = useMutation(UPDATE_TASK, {
    refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
  })

  const [createComment] = useMutation(CREATE_TASK_COMMENT, {
    refetchQueries: [{ query: GET_TASK, variables: { id: selectedTaskId } }],
  })

  const handleCreateTask = () => {
    setEditingTask(undefined)
    setIsTaskModalOpen(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setIsTaskModalOpen(true)
  }

  const handleDeleteTask = async (taskId: string) => {
    try {
      const result = await deleteTask({ variables: { id: taskId } })
      if (result.data?.deleteTask?.success) {
        toast.success('Task deleted successfully!')
      } else {
        toast.error(result.data?.deleteTask?.errors?.[0] || 'Failed to delete task')
      }
    } catch (error) {
      toast.error('An error occurred')
      console.error(error)
    }
  }

  const handleTaskStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const result = await updateTaskStatus({
        variables: { id: taskId, status: newStatus },
      })
      if (result.data?.updateTask?.success) {
        toast.success('Task status updated!')
      }
    } catch (error) {
      toast.error('Failed to update status')
      console.error(error)
    }
  }

  const handleViewComments = (taskId: string) => {
    setSelectedTaskId(taskId)
    setIsCommentModalOpen(true)
  }

  const handleAddComment = async () => {
    if (!commentText.trim() || !authorEmail.trim()) {
      toast.error('Please fill in all fields')
      return
    }

    try {
      const result = await createComment({
        variables: {
          taskId: selectedTaskId,
          content: commentText,
          authorEmail,
        },
      })

      if (result.data?.createTaskComment?.success) {
        toast.success('Comment added!')
        setCommentText('')
        setAuthorEmail('')
      } else {
        toast.error(result.data?.createTaskComment?.errors?.[0] || 'Failed to add comment')
      }
    } catch (error) {
      toast.error('An error occurred')
      console.error(error)
    }
  }

  if (projectLoading) return <LoadingSpinner />
  if (projectError) return <ErrorMessage message={projectError.message} />
  if (!projectData?.project) {
    return <ErrorMessage message="Project not found" />
  }

  const project = projectData.project
  const tasks: Task[] = tasksData?.allTasks || []
  const selectedTask = taskDetailsData?.task

  const getPriorityBadge = (priority: number) => {
    const colors = {
      1: 'bg-blue-100 text-blue-800',
      2: 'bg-yellow-100 text-yellow-800',
      3: 'bg-orange-100 text-orange-800',
      4: 'bg-red-100 text-red-800',
    }
    const labels = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' }
    return (
      <span className={`badge ${colors[priority as keyof typeof colors]}`}>
        {labels[priority as keyof typeof labels]}
      </span>
    )
  }

  const groupedTasks = {
    TODO: tasks.filter(t => t.status === 'TODO'),
    IN_PROGRESS: tasks.filter(t => t.status === 'IN_PROGRESS'),
    DONE: tasks.filter(t => t.status === 'DONE'),
  }

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="mb-6">
        <Link to="/dashboard" className="text-primary-600 hover:text-primary-700">
          ← Back to Dashboard
        </Link>
      </nav>

      {/* Project Header */}
      <div className="card mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
              <StatusBadge status={project.status} type="project" />
            </div>
            <p className="text-gray-600">{project.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
          <div>
            <div className="text-sm text-gray-600">Progress</div>
            <div className="text-2xl font-bold text-gray-900">{project.completionRate.toFixed(0)}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Total Tasks</div>
            <div className="text-2xl font-bold text-gray-900">{project.taskCount}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Completed</div>
            <div className="text-2xl font-bold text-green-600">{project.completedTasks}</div>
          </div>
          {project.dueDate && (
            <div>
              <div className="text-sm text-gray-600">Due Date</div>
              <div className={`text-lg font-semibold ${project.isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                {format(new Date(project.dueDate), 'MMM d, yyyy')}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Filter:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'ALL')}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="ALL">All Tasks</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <button onClick={handleCreateTask} className="btn btn-primary">
          <svg className="w-5 h-5 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Task
        </button>
      </div>

      {/* Task Board */}
      {tasksLoading ? (
        <LoadingSpinner />
      ) : tasks.length === 0 ? (
        <div className="text-center py-12 card">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new task.</p>
          <div className="mt-6">
            <button onClick={handleCreateTask} className="btn btn-primary">
              Create Task
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* TO DO Column */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-3 h-3 rounded-full bg-gray-400 mr-2"></span>
              To Do ({groupedTasks.TODO.length})
            </h3>
            <div className="space-y-3">
              {groupedTasks.TODO.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleTaskStatusChange}
                  onViewComments={handleViewComments}
                  getPriorityBadge={getPriorityBadge}
                />
              ))}
            </div>
          </div>

          {/* IN PROGRESS Column */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-3 h-3 rounded-full bg-purple-500 mr-2"></span>
              In Progress ({groupedTasks.IN_PROGRESS.length})
            </h3>
            <div className="space-y-3">
              {groupedTasks.IN_PROGRESS.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleTaskStatusChange}
                  onViewComments={handleViewComments}
                  getPriorityBadge={getPriorityBadge}
                />
              ))}
            </div>
          </div>

          {/* DONE Column */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <span className="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
              Done ({groupedTasks.DONE.length})
            </h3>
            <div className="space-y-3">
              {groupedTasks.DONE.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleTaskStatusChange}
                  onViewComments={handleViewComments}
                  getPriorityBadge={getPriorityBadge}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Task Form Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <TaskForm
          projectId={projectId!}
          task={editingTask}
          onSuccess={() => setIsTaskModalOpen(false)}
          onCancel={() => setIsTaskModalOpen(false)}
        />
      </Modal>

      {/* Comments Modal */}
      <Modal
        isOpen={isCommentModalOpen}
        onClose={() => {
          setIsCommentModalOpen(false)
          setSelectedTaskId('')
          setCommentText('')
          setAuthorEmail('')
        }}
        title={`Comments: ${selectedTask?.title || ''}`}
      >
        <div className="space-y-4">
          {/* Existing Comments */}
          <div className="max-h-96 overflow-y-auto space-y-3">
            {selectedTask?.comments && selectedTask.comments.length > 0 ? (
              selectedTask.comments.map((comment: any) => (
                <div key={comment.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-900">{comment.authorEmail}</span>
                    <span className="text-xs text-gray-500">
                      {format(new Date(comment.createdAt), 'MMM d, yyyy HH:mm')}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No comments yet</p>
            )}
          </div>

          {/* Add Comment Form */}
          <div className="border-t pt-4 space-y-3">
            <h4 className="font-medium text-gray-900">Add Comment</h4>
            <input
              type="email"
              placeholder="Your email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              className="input"
            />
            <textarea
              placeholder="Write your comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              className="input"
            />
            <button onClick={handleAddComment} className="btn btn-primary w-full">
              Add Comment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// Task Card Component
interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onViewComments: (taskId: string) => void
  getPriorityBadge: (priority: number) => JSX.Element
}

const TaskCard = ({ task, onEdit, onDelete, onStatusChange, onViewComments, getPriorityBadge }: TaskCardProps) => {
  return (
    <div className="card bg-white border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900">{task.title}</h4>
        {getPriorityBadge(task.priority)}
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="space-y-2 mb-3">
        {task.assigneeEmail && (
          <div className="flex items-center text-xs text-gray-600">
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            {task.assigneeEmail}
          </div>
        )}

        {task.dueDate && (
          <div className={`flex items-center text-xs ${task.isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {format(new Date(task.dueDate), 'MMM d, HH:mm')}
          </div>
        )}

        <div className="flex items-center text-xs text-gray-600">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
          </svg>
          {task.commentCount} comments
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <select
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
          className="text-xs px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onViewComments(task.id)}
            className="text-xs text-gray-600 hover:text-primary-600"
          >
            Comments
          </button>
          <button
            onClick={() => onEdit(task)}
            className="text-xs text-primary-600 hover:text-primary-700"
          >
            Edit
          </button>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to delete this task?')) {
                onDelete(task.id)
              }
            }}
            className="text-xs text-red-600 hover:text-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetails

