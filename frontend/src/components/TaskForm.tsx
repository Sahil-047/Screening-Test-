import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { CREATE_TASK, UPDATE_TASK } from '../graphql/mutations'
import { GET_ALL_TASKS } from '../graphql/queries'
import { Task, TaskStatus } from '../types'

interface TaskFormProps {
  projectId: string
  task?: Task
  onSuccess: () => void
  onCancel: () => void
}

interface TaskFormData {
  title: string
  description: string
  status: TaskStatus
  assigneeEmail: string
  dueDate: string
  priority: number
}

const TaskForm = ({ projectId, task, onSuccess, onCancel }: TaskFormProps) => {
  const isEditing = !!task
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<TaskFormData>({
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'TODO',
      assigneeEmail: task?.assigneeEmail || '',
      dueDate: task?.dueDate || '',
      priority: task?.priority || 1,
    }
  })

  const [createTask] = useMutation(CREATE_TASK, {
    refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
  })

  const [updateTask] = useMutation(UPDATE_TASK, {
    refetchQueries: [{ query: GET_ALL_TASKS, variables: { projectId } }],
  })

  const onSubmit = async (data: TaskFormData) => {
    setIsSubmitting(true)
    try {
      if (isEditing) {
        const result = await updateTask({
          variables: {
            id: task.id,
            ...data,
            dueDate: data.dueDate || null,
            priority: parseInt(data.priority.toString()),
          },
        })

        if (result.data?.updateTask?.success) {
          toast.success('Task updated successfully!')
          onSuccess()
        } else {
          toast.error(result.data?.updateTask?.errors?.[0] || 'Failed to update task')
        }
      } else {
        const result = await createTask({
          variables: {
            projectId,
            ...data,
            dueDate: data.dueDate || null,
            priority: parseInt(data.priority.toString()),
          },
        })

        if (result.data?.createTask?.success) {
          toast.success('Task created successfully!')
          onSuccess()
        } else {
          toast.error(result.data?.createTask?.errors?.[0] || 'Failed to create task')
        }
      }
    } catch (error) {
      toast.error('An error occurred')
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Task Title *
        </label>
        <input
          {...register('title', { required: 'Task title is required' })}
          type="text"
          className="input"
          placeholder="Enter task title"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          {...register('description')}
          rows={3}
          className="input"
          placeholder="Enter task description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select {...register('status')} className="input">
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Priority
          </label>
          <select {...register('priority')} className="input">
            <option value="1">Low</option>
            <option value="2">Medium</option>
            <option value="3">High</option>
            <option value="4">Critical</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Assignee Email
          </label>
          <input
            {...register('assigneeEmail', {
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
            type="email"
            className="input"
            placeholder="assignee@example.com"
          />
          {errors.assigneeEmail && (
            <p className="mt-1 text-sm text-red-600">{errors.assigneeEmail.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Due Date
          </label>
          <input
            {...register('dueDate')}
            type="datetime-local"
            className="input"
          />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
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
          {isSubmitting ? 'Saving...' : isEditing ? 'Update Task' : 'Create Task'}
        </button>
      </div>
    </form>
  )
}

export default TaskForm

