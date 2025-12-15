"""
Main GraphQL schema for the Project Management System.
"""
import graphene
from apps.organizations.schema import OrganizationQuery
from apps.projects.schema import ProjectQuery, ProjectMutation
from apps.tasks.schema import TaskQuery, TaskMutation


class Query(
    OrganizationQuery,
    ProjectQuery,
    TaskQuery,
    graphene.ObjectType
):
    """Root query combining all app queries."""
    pass


class Mutation(
    ProjectMutation,
    TaskMutation,
    graphene.ObjectType
):
    """Root mutation combining all app mutations."""
    pass


schema = graphene.Schema(query=Query, mutation=Mutation)

