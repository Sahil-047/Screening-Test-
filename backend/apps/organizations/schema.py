"""
GraphQL schema for Organizations.
"""
import graphene
from graphene_django import DjangoObjectType
from .models import Organization


class OrganizationType(DjangoObjectType):
    """GraphQL type for Organization model."""
    
    project_count = graphene.Int()
    active_projects_count = graphene.Int()
    
    class Meta:
        model = Organization
        fields = (
            'id', 'name', 'slug', 'contact_email', 
            'description', 'is_active', 'created_at', 'updated_at'
        )

    def resolve_project_count(self, info):
        return self.get_project_count()

    def resolve_active_projects_count(self, info):
        return self.get_active_projects_count()


class OrganizationQuery(graphene.ObjectType):
    """Queries for organizations."""
    
    organization = graphene.Field(
        OrganizationType,
        slug=graphene.String(required=True),
        description="Get a single organization by slug"
    )
    all_organizations = graphene.List(
        OrganizationType,
        description="Get all organizations"
    )
    
    def resolve_organization(self, info, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            return None
    
    def resolve_all_organizations(self, info):
        return Organization.objects.filter(is_active=True)

