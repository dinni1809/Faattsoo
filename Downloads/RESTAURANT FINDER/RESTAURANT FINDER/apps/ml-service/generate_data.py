import pandas as pd
import random
from datetime import datetime, timedelta

start_date = datetime(2026, 3, 28)

data = []

event_types = ["Concert", "Festival", "Sports", "None"]

for i in range(30):
    date = start_date + timedelta(days=i)
    day_of_week = date.weekday()

    holiday = random.choice([0, 1])
    event_nearby = random.choice([0, 1])

    event_type = random.choice(event_types) if event_nearby else "None"

    base_customers = 80

    if holiday:
        base_customers += 40
    if event_nearby:
        base_customers += 30
    if day_of_week >= 5:
        base_customers += 20

    customers = base_customers + random.randint(-10, 10)
    revenue = customers * random.randint(200, 300)

    data.append([
        date.strftime("%Y-%m-%d"),
        customers,
        revenue,
        holiday,
        event_nearby,
        event_type,
        day_of_week
    ])

df = pd.DataFrame(data, columns=[
    "date", "customers", "revenue", "holiday",
    "event_nearby", "event_type", "day_of_week"
])

df.to_csv("restaurant_data.csv", index=False)

print("✅ Dataset created")