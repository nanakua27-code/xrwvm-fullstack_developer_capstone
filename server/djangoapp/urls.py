from django.urls import path
from django.conf.urls.static import static
from django.conf import settings

from . import views


app_name = 'djangoapp'


urlpatterns = [

    # User registration
    path(
        'register',
        views.registration,
        name='register'
    ),

    # User login
    path(
        'login',
        views.login_user,
        name='login'
    ),

    # User logout
    path(
        'logout',
        views.logout_request,
        name='logout'
    ),

    # Fetch all dealerships
    path(
        'get_dealers',
        views.get_dealerships,
        name='get_dealers'
    ),

    # Fetch dealerships by state
    path(
        'get_dealers/<str:state>',
        views.get_dealerships,
        name='get_dealers_by_state'
    ),

    # Fetch dealership details
    path(
        'dealer/<int:dealer_id>',
        views.get_dealer_details,
        name='dealer_details'
    ),

    # Fetch reviews for a dealership
    path(
        'dealer/<int:dealer_id>/reviews',
        views.get_dealer_reviews,
        name='dealer_reviews'
    ),

    # Add dealership review
    path(
        'add_review',
        views.add_review,
        name='add_review'
    ),

    # Fetch car makes and models
    path(
        'get_cars',
        views.get_cars,
        name='getcars'
    ),

] + static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT
)
