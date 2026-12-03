from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_says_ok() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "broken on purpose"


def test_unknown_route_is_404() -> None:
    assert client.get("/api/nope").status_code == 404
