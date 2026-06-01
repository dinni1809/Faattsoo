from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any


def build_feature_vector(today: dict[str, Any], same_weekday_last_week: dict[str, Any]) -> list[int]:
    return [
        int(today["customers"]),
        int(same_weekday_last_week["customers"]),
        1 if today.get("holiday") else 0,
        1 if today.get("event_nearby") else 0,
    ]


def start_of_utc_day(value: datetime | None = None) -> datetime:
    current = value or datetime.now(UTC)
    return current.replace(hour=0, minute=0, second=0, microsecond=0)


def same_weekday_previous_week(value: datetime | None = None) -> datetime:
    return start_of_utc_day(value) - timedelta(days=7)
