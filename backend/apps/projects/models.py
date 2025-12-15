from django.db import models
from apps.core.models import TimeStampedModel
from apps.core.middleware import get_current_organization


class OrganizationAwareManager(models.Manager):
    """
    Manager that automatically filters by organization context.
    """
    
    def get_queryset(self):
        queryset = super().get_queryset()
        organization = get_current_organization()
        if organization:
            return queryset.filter(organization=organization)
        return queryset


class Project(TimeStampedModel):
    """
    Project model representing a project within an organization.
    """
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('COMPLETED', 'Completed'),
        ('ON_HOLD', 'On Hold'),
        ('ARCHIVED', 'Archived'),
    ]

    organization = models.ForeignKey(
        'organizations.Organization',
        on_delete=models.CASCADE,
        related_name='projects'
    )
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='ACTIVE'
    )
    due_date = models.DateField(null=True, blank=True)
    
    # Managers
    objects = models.Manager()  # Default manager
    org_objects = OrganizationAwareManager()  # Organization-aware manager

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Project'
        verbose_name_plural = 'Projects'
        indexes = [
            models.Index(fields=['organization', 'status']),
            models.Index(fields=['organization', 'due_date']),
        ]

    def __str__(self):
        return f"{self.name} ({self.organization.name})"

    def get_task_count(self):
        """Returns the total number of tasks in this project."""
        return self.tasks.count()

    def get_completed_tasks_count(self):
        """Returns the number of completed tasks."""
        return self.tasks.filter(status='DONE').count()

    def get_completion_rate(self):
        """Returns the project completion rate as a percentage."""
        total = self.get_task_count()
        if total == 0:
            return 0
        completed = self.get_completed_tasks_count()
        return round((completed / total) * 100, 2)

    def get_overdue_status(self):
        """Check if project is overdue."""
        if self.due_date:
            from django.utils import timezone
            return timezone.now().date() > self.due_date
        return False

