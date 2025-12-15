/**
 * GraphQL queries for fetching data.
 */
import { gql } from '@apollo/client';

export const GET_ORGANIZATION = gql`
  query GetOrganization($slug: String!) {
    organization(slug: $slug) {
      id
      name
      slug
      contactEmail
      description
      isActive
      projectCount
      activeProjectsCount
      createdAt
      updatedAt
    }
  }
`;

export const GET_ALL_ORGANIZATIONS = gql`
  query GetAllOrganizations {
    allOrganizations {
      id
      name
      slug
      contactEmail
      description
      isActive
      projectCount
      activeProjectsCount
    }
  }
`;

export const GET_ALL_PROJECTS = gql`
  query GetAllProjects($organizationSlug: String!, $status: String) {
    allProjects(organizationSlug: $organizationSlug, status: $status) {
      id
      name
      description
      status
      dueDate
      taskCount
      completedTasks
      completionRate
      isOverdue
      createdAt
      updatedAt
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    project(id: $id) {
      id
      name
      description
      status
      dueDate
      taskCount
      completedTasks
      completionRate
      isOverdue
      createdAt
      updatedAt
      organization {
        id
        name
        slug
      }
    }
  }
`;

export const GET_PROJECT_STATS = gql`
  query GetProjectStats($organizationSlug: String!) {
    projectStats(organizationSlug: $organizationSlug) {
      totalProjects
      activeProjects
      completedProjects
      onHoldProjects
      totalTasks
      completedTasks
      overallCompletionRate
    }
  }
`;

export const GET_ALL_TASKS = gql`
  query GetAllTasks($projectId: ID!, $status: String, $assigneeEmail: String) {
    allTasks(projectId: $projectId, status: $status, assigneeEmail: $assigneeEmail) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      priority
      commentCount
      isOverdue
      createdAt
      updatedAt
      project {
        id
        name
      }
    }
  }
`;

export const GET_TASK = gql`
  query GetTask($id: ID!) {
    task(id: $id) {
      id
      title
      description
      status
      assigneeEmail
      dueDate
      priority
      commentCount
      isOverdue
      createdAt
      updatedAt
      project {
        id
        name
      }
      comments {
        id
        content
        authorEmail
        createdAt
      }
    }
  }
`;

export const GET_TASK_COMMENTS = gql`
  query GetTaskComments($taskId: ID!) {
    taskComments(taskId: $taskId) {
      id
      content
      authorEmail
      createdAt
      updatedAt
    }
  }
`;

