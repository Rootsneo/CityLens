import os
import requests
from dotenv import load_dotenv

load_dotenv()

PEXELS_API_KEY = os.getenv("PEXELS_API_KEY")


def get_place_image(place_name: str):
    try:
        response = requests.get(
            "https://api.pexels.com/v1/search",
            headers={
                "Authorization": PEXELS_API_KEY
            },
            params={
                "query": place_name,
                "per_page": 1
            }
        )

        data = response.json()

        if data.get("photos"):
            return data["photos"][0]["src"]["large"]

        return ""

    except Exception as e:
        print("Pexels Error:", e)
        return ""