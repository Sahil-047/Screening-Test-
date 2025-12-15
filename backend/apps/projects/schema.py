"""
GraphQL schema for Projects.
"""
import graphene
from graphene_django import DjangoObjectType
from django.db.models import Count, Q
from .models import Project
from apps.organizations.models import Organization


class ProjectType(DjangoObjectType):
    """GraphQL type for Project model."""
    
    task_count = graphene.Int()
    completed_tasks = graphene.Int()
    completion_rate = graphene.Float()
    is_overdue = graphene.Boolean()
    
    class Meta:
        model = Project
        fields = (
            'id', 'organization', 'name', 'description', 
            'status', 'due_date', 'created_at', 'updated_at'
        )

    def resolve_task_count(self, info):
        return self.get_task_count()

    def resolve_completed_tasks(self, info):
        return self.get_completed_tasks_count()

    def resolve_completion_rate(self, info):
        return self.get_completion_rate()

    def resolve_is_overdue(self, info):
        return self.get_overdue_status()


class ProjectStatsType(graphene.ObjectType):
    """Type for project statistics."""
    total_projects = graphene.Int()
    active_projects = graphene.Int()
    completed_projects = graphene.Int()
    on_hold_projects = graphene.Int()
    total_tasks = graphene.Int()
    completed_tasks = graphene.Int()
    overall_completion_rate = graphene.Float()


class ProjectQuery(graphene.ObjectType):
    """Queries for projects."""
    
    project = graphene.Field(
        ProjectType,
        id=graphene.ID(required=True),
        description="Get a single project by ID"
    )
    all_projects = graphene.List(
        ProjectType,
        organization_slug=graphene.String(required=True),
        status=graphene.String(),
        description="Get all projects for an organization"
    )
    project_stats = graphene.Field(
        ProjectStatsType,
        organization_slug=graphene.String(required=True),
        description="Get statistics for organization's projects"
    )
    
    def resolve_project(self, info, id):
        try:
            return Project.objects.select_related('organization').get(pk=id)
        except Project.DoesNotExist:
            return None
    
    def resolve_all_projects(self, info, organization_slug, status=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            projects = Project.objects.filter(organization=organization)
            
            if status:
                projects = projects.filter(status=status)
            
            return projects.select_related('organization').prefetch_related('tasks')
        except Organization.DoesNotExist:
            return []
    
    def resolve_project_stats(self, info, organization_slug):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            projects = Project.objects.filter(organization=organization)
            
            stats = projects.aggregate(
                total=Count('id'),
                active=Count('id', filter=Q(status='ACTIVE')),
                completed=Count('id', filter=Q(status='COMPLETED')),
                on_hold=Count('id', filter=Q(status='ON_HOLD')),
            )
            
            # Calculate task statistics
            total_tasks = 0
            completed_tasks = 0
            for project in projects:
                total_tasks += project.get_task_count()
                completed_tasks += project.get_completed_tasks_count()
            
            completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
            
            return ProjectStatsType(
                total_projects=stats['total'],
                active_projects=stats['active'],
                completed_projects=stats['completed'],
                on_hold_projects=stats['on_hold'],
                total_tasks=total_tasks,
                completed_tasks=completed_tasks,
                overall_completion_rate=round(completion_rate, 2)
            )
        except Organization.DoesNotExist:
            return None


class CreateProject(graphene.Mutation):
    """Mutation to create a new project."""
    
    class Arguments:
        organization_slug = graphene.String(required=True)
        name = graphene.String(required=True)
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, organization_slug, name, description=None, status='ACTIVE', due_date=None):
        try:
            organization = Organization.objects.get(slug=organization_slug)
            
            project = Project.objects.create(
                organization=organization,
                name=name,
                description=description or '',
                status=status,
                due_date=due_date
            )
            
            return CreateProject(project=project, success=True, errors=[])
        except Organization.DoesNotExist:
            return CreateProject(
                project=None,
                success=False,
                errors=['Organization not found']
            )
        except Exception as e:
            return CreateProject(
                project=None,
                success=False,
                errors=[str(e)]
            )


class UpdateProject(graphene.Mutation):
    """Mutation to update an existing project."""
    
    class Arguments:
        id = graphene.ID(required=True)
        name = graphene.String()
        description = graphene.String()
        status = graphene.String()
        due_date = graphene.Date()
    
    project = graphene.Field(ProjectType)
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id, name=None, description=None, status=None, due_date=None):
        try:
            project = Project.objects.get(pk=id)
            
            if name is not None:
                project.name = name
            if description is not None:
                project.description = description
            if status is not None:
                project.status = status
            if due_date is not None:
                project.due_date = due_date
            
            project.save()
            
            return UpdateProject(project=project, success=True, errors=[])
        except Project.DoesNotExist:
            return UpdateProject(
                project=None,
                success=False,
                errors=['Project not found']
            )
        except Exception as e:
            return UpdateProject(
                project=None,
                success=False,
                errors=[str(e)]
            )


class DeleteProject(graphene.Mutation):
    """Mutation to delete a project."""
    
    class Arguments:
        id = graphene.ID(required=True)
    
    success = graphene.Boolean()
    errors = graphene.List(graphene.String)
    
    def mutate(self, info, id):
        try:
            project = Project.objects.get(pk=id)
            project.delete()
            return DeleteProject(success=True, errors=[])
        except Project.DoesNotExist:
            return DeleteProject(success=False, errors=['Project not found'])
        except Exception as e:
            return DeleteProject(success=False, errors=[str(e)])


class ProjectMutation(graphene.ObjectType):
    """Mutations for projects."""
    create_project = CreateProject.Field()
    update_project = UpdateProject.Field()
    delete_project = DeleteProject.Field()

