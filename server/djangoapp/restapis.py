import requests
import os
from dotenv import load_dotenv
from urllib.parse import urlencode, quote

load_dotenv(
    os.path.join(os.path.dirname(__file__), '.env'),
    override=True
)

backend_url = os.getenv(
    'backend_url',
    default="http://localhost:3030"
).strip().rstrip('/')


sentiment_analyzer_url = os.getenv(
    'sentiment_analyzer_url',
    default="http://localhost:5050/"
).rstrip('/') + '/'


# --------------------------------------------------
# GET REQUEST
# --------------------------------------------------

def get_request(endpoint, **kwargs):
    request_url = backend_url + '/' + endpoint.lstrip('/')

    if kwargs:
        request_url += '?' + urlencode(kwargs)

    print(f"GET from {request_url}")

    try:
        response = requests.get(
            request_url,
            timeout=10
        )

        response.raise_for_status()

        return response.json()

    except requests.RequestException as error:
        print(f"Network exception occurred: {error}")
        return None

    except ValueError as error:
        print(f"Invalid JSON response: {error}")
        return None


# --------------------------------------------------
# REVIEW SENTIMENT ANALYSIS
# --------------------------------------------------

def analyze_review_sentiments(text):

    encoded_text = quote(str(text), safe='')

    request_url = (
        sentiment_analyzer_url +
        "analyze/" +
        encoded_text
    )

    print(
        "GET from sentiment analyzer service at "
        f"{request_url}"
    )

    try:
        response = requests.get(
            request_url,
            timeout=10
        )

        if response.status_code == 200:
            sentiment_data = response.json()

            return sentiment_data.get(
                'sentiment',
                'neutral'
            )

        print(
            f"Error from sentiment service: "
            f"{response.status_code}"
        )

        return "neutral"

    except Exception as error:
        print(f"Exception in sentiment analysis: {error}")
        return "neutral"


# --------------------------------------------------
# POST REVIEW
# --------------------------------------------------

def post_review(data_dict):

    request_url = backend_url + "/insert_review"

    try:
        response = requests.post(
            request_url,
            json=data_dict,
            timeout=10
        )

        response.raise_for_status()

        return response.json()

    except requests.RequestException as error:
        print(f"Network exception occurred: {error}")
        return None

    except ValueError as error:
        print(f"Invalid JSON response: {error}")
        return None
