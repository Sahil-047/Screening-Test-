from django.db import models
from django.utils.text import slugify
from apps.core.models import TimeStampedModel


class Organization(TimeStampedModel):
    """
    Organization model for multi-tenancy support.
    Each organization is a separate tenant with isolated data.
    """
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True, max_length=100)
    contact_email = models.EmailField()
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Organization'
        verbose_name_plural = 'Organizations'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def get_project_count(self):
        """Returns the number of projects in this organization."""
        return self.projects.count()

    def get_active_projects_count(self):
        """Returns the number of active projects."""
        return self.projects.filter(status='ACTIVE').count()

