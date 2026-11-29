import os
import django
from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'denti_backend.settings')
django.setup()
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from api.middleware import QueryTokenAuthMiddleware
import api.routing

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    # AuthMiddlewareStack preserves session auth; QueryTokenAuthMiddleware
    # additionally resolves the DRF token used by the React WebSocket client.
    "websocket": AuthMiddlewareStack(
        QueryTokenAuthMiddleware(
            URLRouter(api.routing.websocket_urlpatterns)
        )
    ),
})
