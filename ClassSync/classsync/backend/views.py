from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Event, Membership
import json


def get_user_events(request, user_id):
    memberships = Membership.objects.filter(user_id=user_id)
    calendars = [m.calendar for m in memberships]

    events = Event.objects.filter(calendar__in=calendars)

    data = []
    for e in events:
        data.append({
            "id": e.id,
            "title": e.title,
            "date": str(e.date),
            "calendar": e.calendar.name
        })

    return JsonResponse(data, safe=False)


@csrf_exempt
def create_event(request):
    body = json.loads(request.body)

    user_id = body['user_id']
    calendar_id = body['calendar_id']

    membership = Membership.objects.get(user_id=user_id, calendar_id=calendar_id)

    if membership.role != 'admin':
        return JsonResponse({"error": "No permission"}, status=403)

    Event.objects.create(
        title=body['title'],
        date=body['date'],
        calendar_id=calendar_id
    )

    return JsonResponse({"message": "Event created"})


@csrf_exempt
def delete_event(request, event_id):
    if request.method == "DELETE":
        body = json.loads(request.body)
        user_id = body['user_id']

        event = Event.objects.get(id=event_id)

        membership = Membership.objects.get(
            user_id=user_id,
            calendar=event.calendar
        )

        if membership.role != 'admin':
            return JsonResponse({"error": "No permission"}, status=403)

        event.delete()
        return JsonResponse({"message": "Deleted"})


@csrf_exempt
def edit_event(request, event_id):
    if request.method == "PUT":
        body = json.loads(request.body)
        user_id = body['user_id']

        event = Event.objects.get(id=event_id)

        membership = Membership.objects.get(
            user_id=user_id,
            calendar=event.calendar
        )

        if membership.role != 'admin':
            return JsonResponse({"error": "No permission"}, status=403)

        event.title = body.get("title", event.title)
        event.date = body.get("date", event.date)
        event.save()

        return JsonResponse({"message": "Updated"})