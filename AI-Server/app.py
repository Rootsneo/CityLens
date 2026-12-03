from flask import Flask, request, jsonify
from services.memory_service import build_memory_context
from lumi.agent import route_request

app = Flask(__name__)


@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()
        user_id = data.get("userId")
        memory = build_memory_context(user_id)

        response = route_request(
            user_id=data.get("userId"),
            message=data.get("message", ""),
            image_url=data.get("imageUrl"),
            latitude=data.get("latitude"),
            longitude=data.get("longitude"),
            memory=memory
        )

        return jsonify(response.model_dump())

    except Exception as e:

        print("Lumi Error:", e)

        return jsonify({
            "type": "chat",
            "mood": "surprised",
            "lumiMessage": "🐰 Oops! Something went wrong while I was exploring."
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=8000,
        debug=True
    )