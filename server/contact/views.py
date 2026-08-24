import html
import logging

import requests
from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import ContactSerializer

logger = logging.getLogger(__name__)

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


class ContactView(APIView):
    permission_classes = []
    throttle_scope = 'contact'

    def post(self, request):
        serializer = ContactSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        if not settings.BREVO_API_KEY:
            logger.error("BREVO_API_KEY is not set in environment")
            return Response(
                {'error': 'Email service is not available right now. Please try again later.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        contact_email = getattr(settings, 'CONTACT_EMAIL', 'siradjboulemaiz@gmail.com')

        # Escape all user-supplied values before embedding them in HTML.
        name = html.escape(data['name'])
        email = html.escape(data['email'])
        subject = html.escape(data['subject'])
        message = html.escape(data['message']).replace('\n', '<br>')

        headers = {
            "accept": "application/json",
            "api-key": settings.BREVO_API_KEY,
            "content-type": "application/json",
        }

        admin_email = {
            "sender": {"name": "Brothers Shop", "email": contact_email},
            "to": [{"email": contact_email}],
            # Let the shop reply straight to the customer.
            "replyTo": {"email": data['email'], "name": data['name']},
            "subject": f"Contact Form: {data['subject']}",
            "htmlContent": (
                "<!DOCTYPE html><html><body>"
                "<h2>New Contact Message</h2>"
                f"<p><strong>Name:</strong> {name}</p>"
                f"<p><strong>Email:</strong> {email}</p>"
                f"<p><strong>Subject:</strong> {subject}</p>"
                "<p><strong>Message:</strong></p>"
                f"<p>{message}</p>"
                "</body></html>"
            ),
        }

        customer_email = {
            "sender": {"name": "Brothers Shop", "email": contact_email},
            "to": [{"email": data['email']}],
            "subject": "Thank you for contacting Brothers Shop",
            "htmlContent": (
                "<!DOCTYPE html><html><body>"
                "<h2>Thank you for contacting us!</h2>"
                f"<p>Dear {name},</p>"
                "<p>We have received your message and will get back to you within 24 hours.</p>"
                "<br><p>Best regards,<br>Brothers Shop Team</p>"
                "</body></html>"
            ),
        }

        try:
            resp_admin = requests.post(BREVO_URL, json=admin_email, headers=headers, timeout=10)
            resp_customer = requests.post(BREVO_URL, json=customer_email, headers=headers, timeout=10)
        except requests.exceptions.RequestException as e:
            # Log the detail server-side; never leak it to the client.
            logger.error("Brevo request failed: %s - %s", type(e).__name__, e)
            return Response(
                {'error': 'Could not send your message right now. Please try again later.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if resp_admin.status_code == 201 and resp_customer.status_code == 201:
            return Response({'message': 'Message sent successfully!'}, status=status.HTTP_200_OK)

        logger.error(
            "Brevo rejected email. admin=%s body=%s | customer=%s body=%s",
            resp_admin.status_code, resp_admin.text,
            resp_customer.status_code, resp_customer.text,
        )
        return Response(
            {'error': 'Could not send your message right now. Please try again later.'},
            status=status.HTTP_502_BAD_GATEWAY,
        )
