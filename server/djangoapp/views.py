import json
import logging

from django.contrib.auth.models import User
from django.contrib.auth import login, logout, authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import CarMake, CarModel
from .restapis import get_request, post_review
from .populate import initiate


logger = logging.getLogger(__name__)


# --------------------------------------------------
# LOGIN USER
# --------------------------------------------------

@csrf_exempt
@require_POST
def login_user(request):
    try:
        data = json.loads(request.body)

        username = data.get('userName')
        password = data.get('password')

        if not username or not password:
            return JsonResponse({
                "error": "Username and password are required"
            }, status=400)

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None:
            login(request, user)

            return JsonResponse({
                "userName": username,
                "status": "Authenticated"
            })

        return JsonResponse({
            "userName": username,
            "error": "Invalid username or password"
        }, status=401)

    except (ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid JSON data"
        }, status=400)


# --------------------------------------------------
# LOGOUT USER
# --------------------------------------------------

@csrf_exempt
@require_POST
def logout_request(request):
    logout(request)

    return JsonResponse({
        "userName": ""
    })


# --------------------------------------------------
# REGISTER USER
# --------------------------------------------------

@csrf_exempt
@require_POST
def registration(request):
    try:
        data = json.loads(request.body)

        username = data.get('userName')
        password = data.get('password')
        first_name = data.get('firstName', '')
        last_name = data.get('lastName', '')
        email = data.get('email', '')

        if not username or not password:
            return JsonResponse({
                "error": "Username and password are required"
            }, status=400)

        if User.objects.filter(username=username).exists():
            return JsonResponse({
                "userName": username,
                "error": "Already Registered"
            }, status=409)

        user = User.objects.create_user(
            username=username,
            first_name=first_name,
            last_name=last_name,
            password=password,
            email=email
        )

        login(request, user)

        return JsonResponse({
            "userName": username,
            "status": "Authenticated"
        })

    except (ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid JSON data"
        }, status=400)


# --------------------------------------------------
# GET ALL DEALERSHIPS OR FILTER BY STATE
# --------------------------------------------------

@require_GET
def get_dealerships(request, state="All"):

    try:
        if state == "All":
            endpoint = "/fetchDealers"
        else:
            endpoint = f"/fetchDealers/{state}"

        dealerships = get_request(endpoint)

        if dealerships is None:
            return JsonResponse({
                "status": 502,
                "error": "Unable to retrieve dealerships"
            }, status=502)

        return JsonResponse({
            "status": 200,
            "dealers": dealerships
        })

    except Exception:
        logger.exception("Error fetching dealerships")

        return JsonResponse({
            "status": 500,
            "error": "Error retrieving dealerships"
        }, status=500)


# --------------------------------------------------
# GET DEALERSHIP DETAILS
# --------------------------------------------------

@require_GET
def get_dealer_details(request, dealer_id):

    try:
        endpoint = f"/fetchDealer/{dealer_id}"

        dealership = get_request(endpoint)

        if dealership is None:
            return JsonResponse({
                "status": 404,
                "error": "Dealership not found"
            }, status=404)

        return JsonResponse({
            "status": 200,
            "dealer": dealership
        })

    except Exception:
        logger.exception("Error fetching dealership details")

        return JsonResponse({
            "status": 500,
            "error": "Unable to retrieve dealership details"
        }, status=500)


# --------------------------------------------------
# GET REVIEWS FOR A DEALER
# --------------------------------------------------

@require_GET
def get_dealer_reviews(request, dealer_id):

    try:
        endpoint = f"/fetchReviews/dealer/{dealer_id}"

        reviews = get_request(endpoint)

        if reviews is None:
            return JsonResponse({
                "status": 502,
                "error": "Unable to retrieve reviews"
            }, status=502)

        return JsonResponse({
            "status": 200,
            "reviews": reviews
        })

    except Exception:
        logger.exception("Error fetching dealer reviews")

        return JsonResponse({
            "status": 500,
            "error": "Unable to retrieve reviews"
        }, status=500)


# --------------------------------------------------
# ADD A REVIEW
# --------------------------------------------------

@csrf_exempt
@require_POST
def add_review(request):

    if request.user.is_anonymous:
        return JsonResponse({
            "status": 403,
            "message": "Unauthorized"
        }, status=403)

    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            return JsonResponse({
                "status": 400,
                "message": "Invalid review data"
            }, status=400)

        data['name'] = request.user.username

        response = post_review(data)

        return JsonResponse({
            "status": 200,
            "response": response
        })

    except (ValueError, TypeError):
        return JsonResponse({
            "status": 400,
            "message": "Invalid JSON data"
        }, status=400)

    except Exception:
        logger.exception("Error posting review")

        return JsonResponse({
            "status": 500,
            "message": "Unable to post review"
        }, status=500)


# --------------------------------------------------
# GET ALL CAR MAKES AND MODELS
# --------------------------------------------------

@require_GET
def get_cars(request):

    count = CarMake.objects.count()

    if count == 0:
        initiate()

    car_models = CarModel.objects.select_related('car_make')

    cars = []

    for car_model in car_models:
        cars.append({
            "CarModel": car_model.name,
            "CarMake": car_model.car_make.name
        })

    return JsonResponse({
        "CarModels": cars
    })
