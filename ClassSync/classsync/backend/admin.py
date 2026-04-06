from django.contrib import admin
from .models import User, Calendar, Membership, Event

admin.site.register(User)
admin.site.register(Calendar)
admin.site.register(Membership)
admin.site.register(Event)