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

    # Fetch reviews for a dealer
    path(
        'dealer/<int:dealer_id>/reviews',
        views.get_dealer_reviews,
        name='dealer_reviews'
    ),

    # Fetch dealership details
    path(
        'dealer/<int:dealer_id>',
        views.get_dealer_details,
        name='dealer_details'
    ),

    # Add review
    path(
        'add_review',
        views.add_review,
        name='add_review'
    ),
    path(
        'get_cars',
        views.get_cars,
        name='getcars'
),
    path(route='get_dealers', view=views.get_dealerships, name='get_dealers'),
    
    path(route='get_dealers/<str:state>', view=views.get_dealerships, name='get_dealers_by_state'),
   
    path('get_dealer/<int:dealer_id>', views.get_dealer_details, name='get_dealer_details'),
        
    path(route='dealer/<int:dealer_id>', view=views.get_dealer_details, name='dealer_details'),

    path(route='add_review', view=views.add_review, name='add_review'),
] + static(
    settings.MEDIA_URL,
    document_root=settings.MEDIA_ROOT
)
