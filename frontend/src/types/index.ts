/**
 * TypeScript types and interfaces for the application.
 */

export interface Organization {
  id: string;
  name: string;
  slug: string;
  contactEmail: string;
  description: string;
  isActive: boolean;
  projectCount: number;
  activeProjectsCount: number;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'ON_HOLD' | 'ARCHIVED';

export interface Project {
  id: string;
  organization: Organization;
  name: string;
  description: string;
  status: ProjectStatus;
  dueDate?: string;
  taskCount: number;
  completedTasks: number;
  completionRate: number;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export interface Task {
  id: string;
  project: Project;
  title: string;
  description: string;
  status: TaskStatus;
  assigneeEmail: string;
  dueDate?: string;
  priority: number;
  commentCount: number;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskComment {
  id: string;
  task: Task;
  content: string;
  authorEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  onHoldProjects: number;
  totalTasks: number;
  completedTasks: number;
  overallCompletionRate: number;
}

export interface CreateProjectInput {
  organizationSlug: string;
  name: string;
  description?: string;
  status?: ProjectStatus;
  dueDate?: string;
}

export interface UpdateProjectInput {
  id: string;
  name?: string;
  description?: string;
  status?: ProjectStatus;
  dueDate?: string;
}

export interface CreateTaskInput {
  projectId: string;
  title: string;
  description?: string;
  status?: TaskStatus;
  assigneeEmail?: string;
  dueDate?: string;
  priority?: number;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  assigneeEmail?: string;
  dueDate?: string;
  priority?: number;
}

export interface CreateCommentInput {
  taskId: string;
  content: string;
  authorEmail: string;
}

