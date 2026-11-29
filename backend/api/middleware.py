"""WebSocket authentication using the project's DRF token authentication.

The browser WebSocket API cannot set an Authorization header. The existing
frontend therefore passes its DRF token as a query parameter. Use WSS in
production and configure reverse-proxy access logs to redact the token query
parameter. A short-lived one-time WebSocket ticket is preferred for a future
hardening iteration.
"""
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from rest_framework.authtoken.models import Token


@database_sync_to_async
def get_user_for_token(token_key):
    if not token_key:
        return AnonymousUser()
    try:
        token = Token.objects.select_related("user").get(key=token_key)
        if token.user.is_active:
            return token.user
    except Token.DoesNotExist:
        pass
    return AnonymousUser()


class QueryTokenAuthMiddleware:
    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        scope = dict(scope)
        query = parse_qs(scope.get("query_string", b"").decode("utf-8", errors="ignore"))
        token_key = query.get("token", [None])[0]
        if token_key:
            scope["user"] = await get_user_for_token(token_key)
        return await self.inner(scope, receive, send)


def QueryTokenAuthMiddlewareStack(inner):
    return QueryTokenAuthMiddleware(inner)
