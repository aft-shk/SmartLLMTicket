import os
import json
from rest_framework.views import APIView
from openai import OpenAI
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from django.db.models import Q, Count, Avg
from django.db.models.functions import TruncDate

from .models import Ticket
from .serializers import TicketSerializer


class TicketViewSet(viewsets.ModelViewSet):
    queryset = Ticket.objects.all().order_by("-created_at")
    serializer_class = TicketSerializer


    @action(detail=False, methods=["post"])
    def classify(self, request):
        description = request.data.get("description")

        if not description:
            return Response(
                {"error": "Description is required"},
                status=400
            )

        try:
            client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

            prompt = f"""
                You are a support ticket classifier.

                Given this support ticket description:

                \"\"\"{description}\"\"\"

                Classify it into:

                Categories (choose one):
                - billing
                - technical
                - account
                - general

                Priorities (choose one):
                - low
                - medium
                - high
                - critical

                Return ONLY valid JSON:
                {{
                "category": "...",
                "priority": "..."
                }}
            """

            response = client.chat.completions.create(
                model="gpt-4.1-mini",

                messages=[
                    {"role": "user", "content": prompt}
                ],
                temperature=0
            )

            content = response.choices[0].message.content.strip()
            parsed = json.loads(content)

            return Response({
                "suggested_category": parsed.get("category"),
                "suggested_priority": parsed.get("priority")
            })

        except Exception as e:
            return Response({
                "suggested_category": None,
                "suggested_priority": None,
                "error": "LLM unavailable"
            })

    def get_queryset(self):
        queryset = super().get_queryset()

        category = self.request.query_params.get("category")
        priority = self.request.query_params.get("priority")
        status = self.request.query_params.get("status")
        search = self.request.query_params.get("search")

        if category:
            queryset = queryset.filter(category=category)

        if priority:
            queryset = queryset.filter(priority=priority)

        if status:
            queryset = queryset.filter(status=status)

        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )

        return queryset
    

    @action(detail=False, methods=["get"], url_path="stats")
    def stats(self, request):
        total = Ticket.objects.count()
        open_count = Ticket.objects.filter(status="open").count()

        priority_data = (
            Ticket.objects
            .values("priority")
            .annotate(count=Count("id"))
        )

        category_data = (
            Ticket.objects
            .values("category")
            .annotate(count=Count("id"))
        )

        daily_counts = (
            Ticket.objects
            .annotate(day=TruncDate("created_at"))
            .values("day")
            .annotate(count=Count("id"))
        )

        avg_per_day = daily_counts.aggregate(avg=Avg("count"))["avg"] or 0

        return Response({
            "total_tickets": total,
            "open_tickets": open_count,
            "avg_tickets_per_day": avg_per_day,
            "priority_breakdown": {
                item["priority"]: item["count"]
                for item in priority_data
            },
            "category_breakdown": {
                item["category"]: item["count"]
                for item in category_data
            }
        })
    



