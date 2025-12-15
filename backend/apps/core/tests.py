from django.test import TestCase
from apps.organizations.models import Organization
from apps.projects.models import Project
from apps.tasks.models import Task


class OrganizationModelTest(TestCase):
    """Tests for Organization model."""
    
    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Organization",
            contact_email="test@example.com"
        )
    
    def test_organization_creation(self):
        """Test that organization is created correctly."""
        self.assertEqual(self.org.name, "Test Organization")
        self.assertEqual(self.org.slug, "test-organization")
        self.assertTrue(self.org.is_active)
    
    def test_organization_str(self):
        """Test string representation."""
        self.assertEqual(str(self.org), "Test Organization")


class ProjectModelTest(TestCase):
    """Tests for Project model."""
    
    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Organization",
            contact_email="test@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Test Project",
            description="Test description",
            status="ACTIVE"
        )
    
    def test_project_creation(self):
        """Test that project is created correctly."""
        self.assertEqual(self.project.name, "Test Project")
        self.assertEqual(self.project.organization, self.org)
        self.assertEqual(self.project.status, "ACTIVE")
    
    def test_project_task_counts(self):
        """Test task count methods."""
        Task.objects.create(
            project=self.project,
            title="Task 1",
            status="TODO"
        )
        Task.objects.create(
            project=self.project,
            title="Task 2",
            status="DONE"
        )
        
        self.assertEqual(self.project.get_task_count(), 2)
        self.assertEqual(self.project.get_completed_tasks_count(), 1)
        self.assertEqual(self.project.get_completion_rate(), 50.0)


class TaskModelTest(TestCase):
    """Tests for Task model."""
    
    def setUp(self):
        self.org = Organization.objects.create(
            name="Test Organization",
            contact_email="test@example.com"
        )
        self.project = Project.objects.create(
            organization=self.org,
            name="Test Project"
        )
        self.task = Task.objects.create(
            project=self.project,
            title="Test Task",
            status="TODO"
        )
    
    def test_task_creation(self):
        """Test that task is created correctly."""
        self.assertEqual(self.task.title, "Test Task")
        self.assertEqual(self.task.project, self.project)
        self.assertEqual(self.task.status, "TODO")

