from django.db import IntegrityError
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    """Return consistent JSON error payloads across DRF views."""
    response = exception_handler(exc, context)

    if response is not None:
        detail = response.data
        message = 'Request could not be processed.'
        if isinstance(detail, dict):
            if 'detail' in detail:
                message = str(detail['detail'])
            else:
                first_key = next(iter(detail))
                first_val = detail[first_key]
                if isinstance(first_val, list) and first_val:
                    message = f'{first_key}: {first_val[0]}'
                else:
                    message = f'{first_key}: {first_val}'
        elif isinstance(detail, list) and detail:
            message = str(detail[0])

        response.data = {
            'success': False,
            'message': message,
            'errors': detail,
        }
        return response

    if isinstance(exc, IntegrityError):
        return Response(
            {
                'success': False,
                'message': 'Database integrity constraint violated.',
                'errors': {'detail': str(exc)},
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    return None
