import { useState, useEffect } from 'react'
import { useMutation, useQuery } from '@apollo/client'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { CREATE_PROJECT, UPDATE_PROJECT, CREATE_TASK, UPDATE_TASK, DELETE_TASK } from '../graphql/mutations'
import { GET_ALL_PROJECTS, GET_ALL_TASKS } from '../graphql/queries'
import { Project, ProjectStatus, TaskStatus } from '../types'

interface ProjectFormProps {
  organizationSlug: string
  project?: Project
  onSuccess: () => void
  onCancel: () => void
}

interface ProjectFormData {
  name: string
  description: string
  status: ProjectStatus
  dueDate: string
}

interface TaskInput {
  id: string
  title: string
  description: string
  status: TaskStatus
  assigneeEmail: string
  priority: number
  dueDate: string
  isNew?: boolean
  isDeleted?: boolean
  isModified?: boolean
}

const ProjectForm = ({ organizationSlug, project, onSuccess, onCancel }: ProjectFormProps) => {
  const isEditing = !!project
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tasks, setTasks] = useState<TaskInput[]>([])
  const [loadingTasks, setLoadingTasks] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<ProjectFormData>({
    defaultValues: {
      name: project?.name || '',
      description: project?.description || '',
      status: project?.status || 'ACTIVE',
      dueDate: project?.dueDate || '',
    }
  })

  // Fetch existing tasks when editing
  const { data: tasksData } = useQuery(GET_ALL_TASKS, {
    variables: { projectId: project?.id },
    skip: !isEditing,
  })

  useEffect(() => {
    if (isEditing && tasksData?.allTasks) {
      const existingTasks: TaskInput[] = tasksData.allTasks.map((task: any) => ({
        id: task.id,
        title: task.title,
        description: task.description || '',
        status: task.status,
        assigneeEmail: task.assigneeEmail || '',
        priority: task.priority,
        dueDate: task.dueDate || '',
        isNew: false,
        isDeleted: false,
        isModified: false,
      }))
      setTasks(existingTasks)
    }
  }, [isEditing, tasksData])

  const [createProject] = useMutation(CREATE_PROJECT, {
    refetchQueries: [{ query: GET_ALL_PROJECTS, variables: { organizationSlug } }],
  })

  const [updateProject] = useMutation(UPDATE_PROJECT, {
    refetchQueries: [{ query: GET_ALL_PROJECTS, variables: { organizationSlug } }],
  })

  const [createTask] = useMutation(CREATE_TASK)
  const [updateTask] = useMutation(UPDATE_TASK)
  const [deleteTask] = useMutation(DELETE_TASK)

  const addTask = () => {
    const newTask: TaskInput = {
      id: `temp-${Date.now()}`,
      title: '',
      description: '',
      status: 'TODO',
      assigneeEmail: '',
      priority: 2,
      dueDate: '',
      isNew: true,
      isDeleted: false,
      isModified: false,
    }
    setTasks([...tasks, newTask])
  }

  const removeTask = (id: string) => {
    const task = tasks.find(t => t.id === id)
    if (task?.isNew) {
      // Remove new tasks completely
      setTasks(tasks.filter(t => t.id !== id))
    } else {
      // Mark existing tasks as deleted
      setTasks(tasks.map(t => 
        t.id === id ? { ...t, isDeleted: true } : t
      ))
    }
  }

  const updateTaskField = (id: string, field: keyof TaskInput, value: string | number) => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        return {
          ...task,
          [field]: value,
          isModified: !task.isNew // Only mark as modified if it's an existing task
        }
      }
      return task
    }))
  }

  const onSubmit = async (data: ProjectFormData) => {
    setIsSubmitting(true)
    try {
      if (isEditing) {
        // Update project
        const result = await updateProject({
          variables: {
            id: project.id,
            ...data,
            dueDate: data.dueDate || null,
          },
        })

        if (result.data?.updateProject?.success) {
          const projectId = project.id
          
          // Handle task operations
          let createdCount = 0
          let updatedCount = 0
          let deletedCount = 0

          // Delete tasks marked for deletion
          const tasksToDelete = tasks.filter(t => t.isDeleted && !t.isNew)
          for (const task of tasksToDelete) {
            try {
              await deleteTask({
                variables: { id: task.id },
                refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
              })
              deletedCount++
            } catch (error) {
              console.error('Error deleting task:', error)
            }
          }

          // Create new tasks
          const newTasks = tasks.filter(t => t.isNew && !t.isDeleted && t.title.trim() !== '')
          for (const task of newTasks) {
            try {
              await createTask({
                variables: {
                  projectId,
                  title: task.title,
                  description: task.description || null,
                  status: task.status,
                  assigneeEmail: task.assigneeEmail || null,
                  priority: task.priority,
                  dueDate: task.dueDate || null,
                },
                refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
              })
              createdCount++
            } catch (error) {
              console.error('Error creating task:', error)
            }
          }

          // Update modified tasks
          const modifiedTasks = tasks.filter(t => t.isModified && !t.isDeleted && !t.isNew)
          for (const task of modifiedTasks) {
            try {
              await updateTask({
                variables: {
                  id: task.id,
                  title: task.title,
                  description: task.description || null,
                  status: task.status,
                  assigneeEmail: task.assigneeEmail || null,
                  priority: task.priority,
                  dueDate: task.dueDate || null,
                },
                refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
              })
              updatedCount++
            } catch (error) {
              console.error('Error updating task:', error)
            }
          }

          const changes = []
          if (updatedCount > 0) changes.push(`${updatedCount} task(s) updated`)
          if (createdCount > 0) changes.push(`${createdCount} task(s) created`)
          if (deletedCount > 0) changes.push(`${deletedCount} task(s) deleted`)

          if (changes.length > 0) {
            toast.success(`Project updated! ${changes.join(', ')}`)
          } else {
            toast.success('Project updated successfully!')
          }
          
          onSuccess()
        } else {
          toast.error(result.data?.updateProject?.errors?.[0] || 'Failed to update project')
        }
      } else {
        // Create project
        const result = await createProject({
          variables: {
            organizationSlug,
            ...data,
            dueDate: data.dueDate || null,
          },
        })

        if (result.data?.createProject?.success) {
          const projectId = result.data.createProject.project.id
          
          // Create tasks if any
          if (tasks.length > 0) {
            const validTasks = tasks.filter(task => task.title.trim() !== '')
            
            for (const task of validTasks) {
              try {
                await createTask({
                  variables: {
                    projectId,
                    title: task.title,
                    description: task.description || null,
                    status: task.status,
                    assigneeEmail: task.assigneeEmail || null,
                    priority: task.priority,
                    dueDate: task.dueDate || null,
                  },
                })
              } catch (error) {
                console.error('Error creating task:', error)
              }
            }
            
            toast.success(`Project created with ${validTasks.length} task(s)!`)
          } else {
            toast.success('Project created successfully!')
          }
          
          onSuccess()
        } else {
          toast.error(result.data?.createProject?.errors?.[0] || 'Failed to create project')
        }
      }
    } catch (error) {
      toast.error('An error occurred')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Filter out deleted tasks from display
  const visibleTasks = tasks.filter(t => !t.isDeleted)

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Project Details Section */}
      <div className="space-y-4">
        <h4 className="text-sm font-semibold text-notion-text uppercase tracking-wide">Project Details</h4>
        
        <div>
          <label className="block text-sm font-medium text-notion-text mb-2">
            Project Name *
          </label>
          <input
            {...register('name', { required: 'Project name is required' })}
            type="text"
            className="input"
            placeholder="Enter project name"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-notion-text mb-2">
            Description
          </label>
          <textarea
            {...register('description')}
            rows={3}
            className="input"
            placeholder="Enter project description"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-notion-text mb-2">
              Status
            </label>
            <select {...register('status')} className="input">
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-notion-text mb-2">
              Due Date
            </label>
            <input
              {...register('dueDate')}
              type="date"
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Tasks Section */}
      <div className="border-t border-notion-border pt-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-sm font-semibold text-notion-text uppercase tracking-wide">
            {isEditing ? 'Manage Tasks' : 'Tasks'}
          </h4>
          <button
            type="button"
            onClick={addTask}
            className="text-sm text-notion-accent hover:text-notion-accent-hover font-medium transition-colors duration-200 flex items-center space-x-1 hover:scale-105 active:scale-95"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Task</span>
          </button>
        </div>

        {visibleTasks.length > 0 ? (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {visibleTasks.map((task, index) => (
              <div key={task.id} className="bg-notion-bg-hover p-4 rounded-lg border border-notion-border space-y-3 transition-all duration-200 hover:border-gray-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold text-notion-text-secondary">
                      Task {index + 1}
                    </span>
                    {task.isNew && (
                      <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full border border-green-200">
                        New
                      </span>
                    )}
                    {task.isModified && (
                      <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full border border-blue-200">
                        Modified
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTask(task.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 p-1 rounded transition-all duration-200"
                    title="Remove task"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div>
                  <input
                    type="text"
                    value={task.title}
                    onChange={(e) => updateTaskField(task.id, 'title', e.target.value)}
                    placeholder="Task title *"
                    className="input text-sm"
                  />
                </div>

                <div>
                  <textarea
                    value={task.description}
                    onChange={(e) => updateTaskField(task.id, 'description', e.target.value)}
                    placeholder="Task description"
                    rows={2}
                    className="input text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-notion-text-secondary mb-1 block">Status</label>
                    <select
                      value={task.status}
                      onChange={(e) => updateTaskField(task.id, 'status', e.target.value)}
                      className="input text-sm"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-notion-text-secondary mb-1 block">Priority</label>
                    <select
                      value={task.priority}
                      onChange={(e) => updateTaskField(task.id, 'priority', parseInt(e.target.value))}
                      className="input text-sm"
                    >
                      <option value="1">Low Priority</option>
                      <option value="2">Medium Priority</option>
                      <option value="3">High Priority</option>
                      <option value="4">Urgent</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-notion-text-secondary mb-1 block">Assignee</label>
                    <input
                      type="email"
                      value={task.assigneeEmail}
                      onChange={(e) => updateTaskField(task.id, 'assigneeEmail', e.target.value)}
                      placeholder="email@example.com"
                      className="input text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-notion-text-secondary mb-1 block">Due Date</label>
                    <input
                      type="date"
                      value={task.dueDate}
                      onChange={(e) => updateTaskField(task.id, 'dueDate', e.target.value)}
                      className="input text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-notion-text-tertiary text-sm">
            No tasks added yet. Click "Add Task" to get started.
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-3 pt-4 border-t border-notion-border">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting 
            ? 'Saving...' 
            : isEditing 
              ? 'Update Project' 
              : visibleTasks.length > 0 
                ? `Create Project with ${visibleTasks.length} Task(s)` 
                : 'Create Project'
          }
        </button>
      </div>
    </form>
  )
}

export default ProjectForm
