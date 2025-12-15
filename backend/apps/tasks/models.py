from django.db import models
from apps.core.models import TimeStampedModel


class Task(TimeStampedModel):
    """
    Task model representing an individual task within a project.
    """
    TASK_STATUS_CHOICES = [
        ('TODO', 'To Do'),
        ('IN_PROGRESS', 'In Progress'),
        ('DONE', 'Done'),
    ]

    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='tasks'
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=TASK_STATUS_CHOICES,
        default='TODO'
    )
    assignee_email = models.EmailField(blank=True)
    due_date = models.DateTimeField(null=True, blank=True)
    priority = models.IntegerField(
        default=1,
        help_text='1=Low, 2=Medium, 3=High, 4=Critical'
    )

    class Meta:
        ordering = ['-priority', '-created_at']
        verbose_name = 'Task'
        verbose_name_plural = 'Tasks'
        indexes = [
            models.Index(fields=['project', 'status']),
            models.Index(fields=['assignee_email']),
            models.Index(fields=['due_date']),
        ]

    def __str__(self):
        return f"{self.title} ({self.project.name})"

    def get_comment_count(self):
        """Returns the number of comments on this task."""
        return self.comments.count()

    def is_overdue(self):
        """Check if task is overdue."""
        if self.due_date and self.status != 'DONE':
            from django.utils import timezone
            return timezone.now() > self.due_date
        return False

    @property
    def organization(self):
        """Get the organization through the project relationship."""
        return self.project.organization


class TaskComment(TimeStampedModel):
    """
    Comment model for task discussions and updates.
    """
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='comments'
    )
    content = models.TextField()
    author_email = models.EmailField()

    class Meta:
        ordering = ['created_at']
        verbose_name = 'Task Comment'
        verbose_name_plural = 'Task Comments'
        indexes = [
            models.Index(fields=['task', 'created_at']),
            models.Index(fields=['author_email']),
        ]

    def __str__(self):
        return f"Comment by {self.author_email} on {self.task.title}"

    @property
    def organization(self):
        """Get the organization through the task->project relationship."""
        return self.task.project.organization

