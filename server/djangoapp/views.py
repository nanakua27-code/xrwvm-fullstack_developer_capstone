from .models import CarMake, CarModel
from django.contrib.auth.models import User
from django.contrib.auth import login, logout, authenticate
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST
from .restapis import get_request, analyze_review_sentiments, post_review

import logging
import json
import requests
from .restapis import post_review

from .populate import initiate


# Get an instance of a logger
logger = logging.getLogger(__name__)

# Node.js / MongoDB API URL
DEALERS_API_URL = "http://localhost:3030"


# Helper function to communicate with Node.js API
def fetch_from_api(endpoint):
    try:
        response = requests.get(
            f"{DEALERS_API_URL}/{endpoint}",
            timeout=10
        )

        response.raise_for_status()

        return response.json()

    except requests.RequestException as error:
        logger.error("API request failed: %s", error)
        return None

    except ValueError as error:
        logger.error("Invalid API response: %s", error)
        return None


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

@require_POST
def logout_request(request):
    logout(request)

    return JsonResponse({
        "userName": ""
    })


# --------------------------------------------------
# REGISTER USER
# --------------------------------------------------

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
# GET ALL DEALERSHIPS
# --------------------------------------------------

@require_GET
def get_dealerships(request):

    dealerships = fetch_from_api("fetchDealers")

    if dealerships is None:
        return JsonResponse({
            "error": "Unable to fetch dealerships"
        }, status=502)

    return JsonResponse(
        dealerships,
        safe=False
    )


# --------------------------------------------------
# GET REVIEWS FOR A PARTICULAR DEALER
# --------------------------------------------------

@require_GET
def get_dealer_reviews(request, dealer_id):

    reviews = fetch_from_api(
        f"fetchReviews/dealer/{dealer_id}"
    )

    if reviews is None:
        return JsonResponse({
            "error": "Unable to fetch dealer reviews"
        }, status=502)

    return JsonResponse(
        reviews,
        safe=False
    )


# --------------------------------------------------
# GET DEALERSHIP DETAILS BY ID
# --------------------------------------------------

@require_GET
def get_dealer_details(request, dealer_id):

    dealership = fetch_from_api(
        f"fetchDealer/{dealer_id}"
    )

    if dealership is None:
        return JsonResponse({
            "error": "Unable to fetch dealership details"
        }, status=502)

    return JsonResponse(
        dealership,
        safe=False
    )


# --------------------------------------------------
# ADD A NEW REVIEW
# --------------------------------------------------

@require_POST
def add_review(request):

    if not request.user.is_authenticated:
        return JsonResponse({
            "error": "You must be logged in to add a review"
        }, status=401)

    try:
        data = json.loads(request.body)

        if not isinstance(data, dict):
            return JsonResponse({
                "error": "Review data must be a JSON object"
            }, status=400)

        required_fields = [
            'dealership',
            'review',
            'purchase',
            'purchase_date',
            'car_make',
            'car_model',
            'car_year'
        ]

        missing_fields = [
            field for field in required_fields
            if field not in data
        ]

        if missing_fields:
            return JsonResponse({
                "error": "Missing required fields",
                "fields": missing_fields
            }, status=400)

        # Use authenticated username
        data['name'] = request.user.username

        response = requests.post(
            f"{DEALERS_API_URL}/insert_review",
            json=data,
            timeout=10
        )

        response.raise_for_status()

        saved_review = response.json()

        return JsonResponse(
            saved_review,
            status=201
        )

    except (ValueError, TypeError):
        return JsonResponse({
            "error": "Invalid JSON data"
        }, status=400)

    except requests.RequestException as error:
        logger.error("Error inserting review: %s", error)

        return JsonResponse({
            "error": "Unable to insert review"
        }, status=502)
# Get all car makes and models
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
#Update the `get_dealerships` render list of dealerships all by default, particular state if state is passed
def get_dealerships(request, state="All"):
    if(state == "All"):
        endpoint = "/fetchDealers"
    else:
        endpoint = "/fetchDealers/"+state
    dealerships = get_request(endpoint)
    return JsonResponse({"status":200,"dealers":dealerships})

    def get_dealer_details(request, dealer_id):
    endpoint = f"/fetchDealer/{dealer_id}"
    dealer = get_request(endpoint)
    return JsonResponse({"status": 200, "dealer": dealer})

def get_dealer_details(request, dealer_id):
    if(dealer_id):
        endpoint = "/fetchDealer/"+str(dealer_id)
        dealership = get_request(endpoint)
        return JsonResponse({"status":200,"dealer":dealership})
    else:
        return JsonResponse({"status":400,"message":"Bad Request"})

def add_review(request):
    if not request.user.is_anonymous:
        data = json.loads(request.body)
        try:
            response = post_review(data)
            print(response)
            return JsonResponse({"status": 200})
        except Exception as e:
            print(f"Error posting review: {e}")
            return JsonResponse({"status": 401, "message": "Error in posting review"})
    else:
        return JsonResponse({"status": 403, "message": "Unauthorized"})
