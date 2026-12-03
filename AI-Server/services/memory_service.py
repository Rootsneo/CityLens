from bson import ObjectId

from services.mongodb import db

def get_user_profile(user_id):

    return db.users.find_one(
        {"_id": ObjectId(user_id)},
        {
            "fullName": 1,
            "preferences.interests": 1,
        }
    )

def get_recent_messages(user_id):

    return list(
        db.lumimessages
        .find({
            "userId": ObjectId(user_id)
        })
        .sort("createdAt", -1)
        .limit(10)
    )


def get_recent_scans(user_id):

    return list(
        db.landmarkscans
        .find({
            "userId": ObjectId(user_id)
        })
        .sort("createdAt", -1)
        .limit(5)
    )


def get_recent_itineraries(user_id):

    return list(
        db.itineraries
        .find({
            "userId": ObjectId(user_id)
        })
        .sort("createdAt", -1)
        .limit(3)
    )


def build_memory_context(user_id):
    user = get_user_profile(user_id)

    messages = get_recent_messages(user_id)

    scans = get_recent_scans(user_id)

    itineraries = get_recent_itineraries(user_id)

    memory = ""

    if user:

        memory += "\nUser Profile:\n"

        memory += (
            f"Name: {user.get('fullName', '')}\n"
        )

        interests = (
            user.get("preferences", {})
            .get("interests", "")
        )

        if interests:
            memory += f"Interests: {interests}\n"

    if scans:

        memory += "\nRecently Scanned Places:\n"

        for scan in scans:

            memory += (
                f"- {scan.get('placeName', '')} "
                f"({scan.get('category', 'other')})\n"
            )

    if itineraries:

        memory += "\nPrevious Itineraries:\n"

        for itinerary in itineraries:

            memory += (
                f"- {itinerary.get('title', '')} "
                f"in {itinerary.get('city', '')}\n"
            )

    if messages:

        memory += "\nRecent Conversation:\n"

        for msg in reversed(messages):

            memory += (
                f"{msg.get('sender', '')}: "
                f"{msg.get('message', '')}\n"
            )

    return memory