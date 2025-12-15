"""
GraphQL schema for Tasks and TaskComments.
"""

import graphene
from graphene_django import DjangoObjectType
from .models import Task, TaskComment
from apps.projects.models import Project


class TaskCommentType(DjangoObjectType):
    """GraphQL type for TaskComment model."""

    class Meta:
        model = TaskComment
        fields = ("id", "task", "content", "author_email", "created_at", "updated_at")


class TaskType(DjangoObjectType):
    """GraphQL type for Task model."""

    comment_count = graphene.Int()
    is_overdue = graphene.Boolean()
    comments = graphene.List(TaskCommentType)

    class Meta:
        model = Task
        fields = (
            "id",
            "project",
            "title",
            "description",
            "status",
            "assignee_email",
            "due_date",
            "priority",
            "created_at",
            "updated_at",
        )

    def resolve_comment_count(self, info):
        return self.get_comment_count()

    def resolve_is_overdue(self, info):
        return self.is_overdue()

    def resolve_comments(self, info):
        return self.comments.all()


class TaskQuery(graphene.ObjectType):
    """Queries for tasks."""

    task = graphene.Field(
        TaskType, id=graphene.ID(required=True), description="Get a single task by ID"
    )
    all_tasks = graphene.List(
        TaskType,
        project_id=graphene.ID(required=True),
        status=graphene.String(),
        assignee_email=graphene.String(),
        description="Get all tasks for a project",
    )
    task_comments = graphene.List(
        TaskCommentType,
        task_id=graphene.ID(required=True),
        description="Get all comments for a task",
    )

    def resolve_task(self, info, id):
        try:
            return Task.objects.select_related("project").get(pk=id)
        except Task.DoesNotExist:
            return None

    def resolve_all_tasks(self, info, project_id, status=None, assignee_email=None):
        try:
            tasks = Task.objects.filter(project_id=project_id)

            if status:
                tasks = tasks.filter(status=status)
            if assignee_email:
                tasks = tasks.filter(assignee_email=assignee_email)

            return tasks.select_related("project").prefetch_related("comments")
        except Exception:
            return []

    def resolve_task_comments(self, info, task_id):
        return TaskComment.objects.filter(task_id=task_id)


class CreateTask(graphene.Mutation):
    """Mutation to create a new task."""

    class Arguments:
        project_id = graphene.ID(required=True)
        title = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        assignee_email = graphene.String()
        due_date = graphene.DateTime()
        priority = graphene.Int()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(
        self,
        info,
        project_id,
        title,
        description=None,
        status="TODO",
        assignee_email="",
        due_date=None,
        priority=1,
    ):
        try:
            project = Project.objects.get(pk=project_id)

            task = Task.objects.create(
                project=project,
                title=title,
                description=description or "",
                status=status,
                assignee_email=assignee_email,
                due_date=due_date,
                priority=priority,
            )

            return CreateTask(task=task, success=True, errors=[])
        except Project.DoesNotExist:
            return CreateTask(task=None, success=False, errors=["Project not found"])
        except Exception as e:
            return CreateTask(task=None, success=False, errors=[str(e)])


class UpdateTask(graphene.Mutation):
    """Mutation to update an existing task."""

    class Arguments:
        id = graphene.ID(required=True)
        title = graphene.String()
        description = graphene.String()
        status = graphene.String()
        assignee_email = graphene.String()
        due_date = graphene.DateTime()
        priority = graphene.Int()

    task = graphene.Field(TaskType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(
        self,
        info,
        id,
        title=None,
        description=None,
        status=None,
        assignee_email=None,
        due_date=None,
        priority=None,
    ):
        try:
            task = Task.objects.get(pk=id)

            if title is not None:
                task.title = title
            if description is not None:
                task.description = description
            if status is not None:
                task.status = status
            if assignee_email is not None:
                task.assignee_email = assignee_email
            if due_date is not None:
                task.due_date = due_date
            if priority is not None:
                task.priority = priority

            task.save()

            return UpdateTask(task=task, success=True, errors=[])
        except Task.DoesNotExist:
            return UpdateTask(task=None, success=False, errors=["Task not found"])
        except Exception as e:
            return UpdateTask(task=None, success=False, errors=[str(e)])


class DeleteTask(graphene.Mutation):
    """Mutation to delete a task."""

    class Arguments:
        id = graphene.ID(required=True)

    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id):
        try:
            task = Task.objects.get(pk=id)
            task.delete()
            return DeleteTask(success=True, errors=[])
        except Task.DoesNotExist:
            return DeleteTask(success=False, errors=["Task not found"])
        except Exception as e:
            return DeleteTask(success=False, errors=[str(e)])


class CreateTaskComment(graphene.Mutation):
    """Mutation to add a comment to a task."""

    class Arguments:
        task_id = graphene.ID(required=True)
        content = graphene.String(required=True)
        author_email = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, task_id, content, author_email):
        try:
            task = Task.objects.get(pk=task_id)

            comment = TaskComment.objects.create(
                task=task, content=content, author_email=author_email
            )

            return CreateTaskComment(comment=comment, success=True, errors=[])
        except Task.DoesNotExist:
            return CreateTaskComment(
                comment=None, success=False, errors=["Task not found"]
            )
        except Exception as e:
            return CreateTaskComment(comment=None, success=False, errors=[str(e)])


class UpdateTaskComment(graphene.Mutation):
    """Mutation to update a task comment."""

    class Arguments:
        id = graphene.ID(required=True)
        content = graphene.String(required=True)

    comment = graphene.Field(TaskCommentType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id, content):
        try:
            comment = TaskComment.objects.get(pk=id)
            comment.content = content
            comment.save()

            return UpdateTaskComment(comment=comment, success=True, errors=[])
        except TaskComment.DoesNotExist:
            return UpdateTaskComment(
                comment=None, success=False, errors=["Comment not found"]
            )
        except Exception as e:
            return UpdateTaskComment(comment=None, success=False, errors=[str(e)])


class DeleteTaskComment(graphene.Mutation):
    """Mutation to delete a task comment."""

    class Arguments:
        id = graphene.ID(required=True)

    success = graphene.Boolean()
    errors = graphene.List(graphene.String)

    def mutate(self, info, id):
        try:
            comment = TaskComment.objects.get(pk=id)
            comment.delete()
            return DeleteTaskComment(success=True, errors=[])
        except TaskComment.DoesNotExist:
            return DeleteTaskComment(success=False, errors=["Comment not found"])
        except Exception as e:
            return DeleteTaskComment(success=False, errors=[str(e)])


class TaskMutation(graphene.ObjectType):
    """Mutations for tasks and comments."""

    create_task = CreateTask.Field()
    update_task = UpdateTask.Field()
    delete_task = DeleteTask.Field()
    create_task_comment = CreateTaskComment.Field()
    update_task_comment = UpdateTaskComment.Field()
    delete_task_comment = DeleteTaskComment.Field()
