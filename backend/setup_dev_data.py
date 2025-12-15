"""
Script to populate the database with sample development data.
Run with: python manage.py shell < setup_dev_data.py
"""
import os
import django
from datetime import date, datetime, timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.organizations.models import Organization
from apps.projects.models import Project
from apps.tasks.models import Task, TaskComment

def create_sample_data():
    """Create sample organizations, projects, tasks, and comments."""
    
    # Clear existing data
    print("Clearing existing data...")
    TaskComment.objects.all().delete()
    Task.objects.all().delete()
    Project.objects.all().delete()
    Organization.objects.all().delete()
    
    # Create Organizations
    print("Creating organizations...")
    org1 = Organization.objects.create(
        name="Acme Corporation",
        slug="acme-corp",
        contact_email="contact@acme.com",
        description="Leading technology company"
    )
    
    org2 = Organization.objects.create(
        name="TechStart Inc",
        slug="techstart",
        contact_email="hello@techstart.io",
        description="Innovative startup"
    )
    
    # Create Projects for Acme Corporation
    print("Creating projects...")
    project1 = Project.objects.create(
        organization=org1,
        name="Website Redesign",
        description="Complete redesign of company website with modern UI/UX",
        status="ACTIVE",
        due_date=date.today() + timedelta(days=30)
    )
    
    project2 = Project.objects.create(
        organization=org1,
        name="Mobile App Development",
        description="Native mobile application for iOS and Android",
        status="ACTIVE",
        due_date=date.today() + timedelta(days=60)
    )
    
    project3 = Project.objects.create(
        organization=org1,
        name="Marketing Campaign Q1",
        description="Q1 marketing initiatives and campaigns",
        status="COMPLETED",
        due_date=date.today() - timedelta(days=10)
    )
    
    # Create Projects for TechStart
    project4 = Project.objects.create(
        organization=org2,
        name="Product Launch",
        description="Launch new SaaS product to market",
        status="ACTIVE",
        due_date=date.today() + timedelta(days=45)
    )
    
    # Create Tasks for Website Redesign
    print("Creating tasks...")
    task1 = Task.objects.create(
        project=project1,
        title="Design Homepage Mockup",
        description="Create high-fidelity mockup for new homepage",
        status="DONE",
        assignee_email="designer@acme.com",
        priority=3,
        due_date=datetime.now() + timedelta(days=5)
    )
    
    task2 = Task.objects.create(
        project=project1,
        title="Implement Responsive Navigation",
        description="Build mobile-responsive navigation component",
        status="IN_PROGRESS",
        assignee_email="dev@acme.com",
        priority=3,
        due_date=datetime.now() + timedelta(days=7)
    )
    
    task3 = Task.objects.create(
        project=project1,
        title="Setup Analytics Integration",
        description="Integrate Google Analytics and tracking pixels",
        status="TODO",
        assignee_email="dev@acme.com",
        priority=2,
        due_date=datetime.now() + timedelta(days=15)
    )
    
    task4 = Task.objects.create(
        project=project1,
        title="Content Migration",
        description="Migrate all content from old to new site",
        status="TODO",
        assignee_email="content@acme.com",
        priority=2,
        due_date=datetime.now() + timedelta(days=20)
    )
    
    # Create Tasks for Mobile App
    task5 = Task.objects.create(
        project=project2,
        title="Setup React Native Project",
        description="Initialize React Native project with proper structure",
        status="DONE",
        assignee_email="mobile@acme.com",
        priority=4,
        due_date=datetime.now() + timedelta(days=3)
    )
    
    task6 = Task.objects.create(
        project=project2,
        title="Design App Architecture",
        description="Plan app architecture and state management",
        status="IN_PROGRESS",
        assignee_email="architect@acme.com",
        priority=4,
        due_date=datetime.now() + timedelta(days=10)
    )
    
    task7 = Task.objects.create(
        project=project2,
        title="Implement Authentication Flow",
        description="Build login/signup with OAuth support",
        status="TODO",
        assignee_email="mobile@acme.com",
        priority=3,
        due_date=datetime.now() + timedelta(days=20)
    )
    
    # Create Tasks for Product Launch
    task8 = Task.objects.create(
        project=project4,
        title="Market Research",
        description="Conduct comprehensive market research and competitor analysis",
        status="DONE",
        assignee_email="research@techstart.io",
        priority=3
    )
    
    task9 = Task.objects.create(
        project=project4,
        title="Create Landing Page",
        description="Design and develop product landing page",
        status="IN_PROGRESS",
        assignee_email="marketing@techstart.io",
        priority=4,
        due_date=datetime.now() + timedelta(days=12)
    )
    
    # Create Comments
    print("Creating comments...")
    TaskComment.objects.create(
        task=task2,
        content="Great progress on the navigation! Make sure to test on various devices.",
        author_email="pm@acme.com"
    )
    
    TaskComment.objects.create(
        task=task2,
        content="Tested on iPhone and Android. Working well on both!",
        author_email="dev@acme.com"
    )
    
    TaskComment.objects.create(
        task=task6,
        content="Let's use Redux for state management. Team has experience with it.",
        author_email="lead@acme.com"
    )
    
    TaskComment.objects.create(
        task=task9,
        content="Landing page mockups are ready for review in Figma.",
        author_email="designer@techstart.io"
    )
    
    print("\n✅ Sample data created successfully!")
    print(f"Organizations: {Organization.objects.count()}")
    print(f"Projects: {Project.objects.count()}")
    print(f"Tasks: {Task.objects.count()}")
    print(f"Comments: {TaskComment.objects.count()}")

if __name__ == "__main__":
    create_sample_data()

