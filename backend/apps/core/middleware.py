"""
Middleware for handling multi-tenancy organization context.
"""
from threading import local

_thread_locals = local()


def get_current_organization():
    """
    Get the current organization from thread-local storage.
    """
    return getattr(_thread_locals, 'organization', None)


def set_current_organization(organization):
    """
    Set the current organization in thread-local storage.
    """
    _thread_locals.organization = organization


class OrganizationMiddleware:
    """
    Middleware to set organization context for multi-tenancy.
    Organization is determined from:
    1. HTTP_X_ORGANIZATION_SLUG header
    2. Query parameter 'organization_slug'
    """
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Get organization slug from header or query parameter
        org_slug = request.headers.get('X-Organization-Slug')
        if not org_slug:
            org_slug = request.GET.get('organization_slug')
        
        if org_slug:
            from apps.organizations.models import Organization
            try:
                organization = Organization.objects.get(slug=org_slug)
                set_current_organization(organization)
                request.organization = organization
            except Organization.DoesNotExist:
                set_current_organization(None)
                request.organization = None
        else:
            set_current_organization(None)
            request.organization = None

        response = self.get_response(request)
        
        # Clean up thread-local storage
        set_current_organization(None)
        
        return response

