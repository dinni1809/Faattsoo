from fastapi.testclient import TestClient

from main import app
from model import predict_footfall


client = TestClient(app)


def test_health() -> None:
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_predict() -> None:
    response = client.post("/predict", json={"features": [142, 128, 0, 1]})

    assert response.status_code == 200
    payload = response.json()
    assert isinstance(payload["prediction"], int)
    assert "peak_time" in payload


def test_predict_footfall_rejects_wrong_feature_count() -> None:
    try:
        predict_footfall([1, 2, 3])
    except ValueError as exc:
        assert "Exactly 4 features" in str(exc)
    else:
        raise AssertionError("Expected ValueError")
