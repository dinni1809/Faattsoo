import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import joblib
import os

# Load CSV
BASE_DIR = os.path.dirname(__file__)
file_path = os.path.join(BASE_DIR, "restaurant_data.csv")

df = pd.read_csv(file_path)
df["date"] = pd.to_datetime(df["date"])
df = df.sort_values("date")

# Feature Engineering: Lag features
df["previous_day_customers"] = df["customers"].shift(1)
df["same_day_last_week"] = df["customers"].shift(7)

# Drop rows with NaN from shifting
df = df.dropna()

# Features for model
features = [
    "previous_day_customers",
    "same_day_last_week",
    "holiday",
    "event_nearby",
    "day_of_week"
]

X = df[features]
y = df["customers"]

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train model
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
mae = mean_absolute_error(y_test, y_pred)
print(f"✅ Model trained. Mean Absolute Error: {mae:.2f}")

# Re-train on full data for production
model.fit(X, y)

# Save model
joblib.dump(model, os.path.join(BASE_DIR, "model.pkl"))
print("✅ Model saved to model.pkl")