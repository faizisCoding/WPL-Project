from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login
from .models import Event, Membership, Calendar
import json


# =========================
# LOGIN
# =========================
@csrf_exempt
def login_view(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid method"}, status=400)

    body = json.loads(request.body)

    user = authenticate(
        username=body.get("username"),
        password=body.get("password")
    )

    if user:
        login(request, user)
        return JsonResponse({"message": "Logged in"})

    return JsonResponse({"error": "Invalid credentials"}, status=401)


# =========================
# GET EVENTS
# =========================
def get_user_events(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Not logged in"}, status=401)

    memberships = Membership.objects.filter(user=request.user)

    events_data = []

    for m in memberships:
        calendar = m.calendar
        role = m.role

        events = Event.objects.filter(calendar=calendar)

        for e in events:
            events_data.append({
                "id": e.id,
                "title": e.title,
                "date": str(e.date),
                "time": str(e.time),
                "calendar": calendar.name,
                "role": role
            })

    return JsonResponse(events_data, safe=False)


# =========================
# CREATE EVENT
# =========================
@csrf_exempt
def create_event(request):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Not logged in"}, status=401)

    if request.method != "POST":
        return JsonResponse({"error": "Invalid method"}, status=400)

    data = json.loads(request.body)

    calendar_id = data.get("calendar_id")
    title = data.get("title")
    date = data.get("date")
    time = data.get("time")

    try:
        calendar = Calendar.objects.get(id=calendar_id)
    except Calendar.DoesNotExist:
        return JsonResponse({"error": "Calendar not found"}, status=404)

    membership = Membership.objects.filter(
        user=request.user,
        calendar=calendar
    ).first()

    if not membership:
        return JsonResponse({"error": "No membership found"}, status=403)

    if membership.role != "admin":
        return JsonResponse({"error": "Forbidden"}, status=403)

    Event.objects.create(
        title=title,
        date=date,
        time=time,
        calendar=calendar
    )

    return JsonResponse({"message": "Event created"})


# =========================
# DELETE EVENT
# =========================
@csrf_exempt
def delete_event(request, event_id):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Not logged in"}, status=401)

    try:
        event = Event.objects.get(id=event_id)
    except Event.DoesNotExist:
        return JsonResponse({"error": "Event not found"}, status=404)

    membership = Membership.objects.filter(
        user=request.user,
        calendar=event.calendar
    ).first()

    if not membership:
        return JsonResponse({"error": "No membership"}, status=403)

    if membership.role != "admin":
        return JsonResponse({"error": "No permission"}, status=403)

    event.delete()
    return JsonResponse({"message": "Deleted"})


# =========================
# EDIT EVENT
# =========================
@csrf_exempt
def edit_event(request, event_id):
    if not request.user.is_authenticated:
        return JsonResponse({"error": "Not logged in"}, status=401)

    if request.method != "PUT":
        return JsonResponse({"error": "Invalid method"}, status=400)

    try:
        event = Event.objects.get(id=event_id)
    except Event.DoesNotExist:
        return JsonResponse({"error": "Event not found"}, status=404)

    membership = Membership.objects.filter(
        user=request.user,
        calendar=event.calendar
    ).first()

    if not membership:
        return JsonResponse({"error": "No membership"}, status=403)

    if membership.role != "admin":
        return JsonResponse({"error": "No permission"}, status=403)

    body = json.loads(request.body)

    event.title = body.get("title", event.title)
    event.date = body.get("date", event.date)
    event.time = body.get("time", event.time)
    event.save()

    return JsonResponse({"message": "Updated"})