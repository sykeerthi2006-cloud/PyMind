"""Unit and API tests for the PyMind backend and QA engine."""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["topics_loaded"] >= 35


def test_knowledge_base_endpoint():
    resp = client.get("/api/knowledge-base")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] >= 35
    assert "Fundamentals" in data["categories"]

    filtered = client.get("/api/knowledge-base?category=Object-Oriented%20Programming")
    assert filtered.status_code == 200
    assert filtered.json()["total"] >= 5


def test_welcome_screen_suggested_questions():
    expected = [
        ("What is Python?", "python_intro"),
        ("Explain the difference between a list and a tuple.", "list_vs_tuple"),
        ("What are Python functions?", "functions"),
        ("Explain object-oriented programming.", "oop"),
        ("What is exception handling?", "exception_handling"),
        ("Explain Python decorators.", "decorators"),
    ]
    for question, expected_id in expected:
        resp = client.post("/api/chat", json={"question": question})
        assert resp.status_code == 200
        data = resp.json()
        assert data["matched_topic_id"] == expected_id, f"Failed for '{question}': got {data['matched_topic_id']}"
        assert data["status"] == "answered"
        assert data["confidence"] >= 0.28


def test_greeting_handling():
    resp = client.post("/api/chat", json={"question": "Hello!"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "greeting"
    assert "PyMind" in data["answer"]


def test_out_of_scope_non_python():
    for q in ["What is the weather in Paris?", "Best chocolate cake recipe", "Who won the cricket match?"]:
        resp = client.post("/api/chat", json={"question": q})
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "out_of_scope"


def test_context_aware_followup():
    history = [
        {"role": "user", "content": "What are Python decorators?"},
        {"role": "assistant", "content": "A decorator wraps a function..."},
    ]
    resp = client.post("/api/chat", json={"question": "Show me an example of it", "history": history})
    assert resp.status_code == 200
    data = resp.json()
    assert data["matched_topic_id"] == "decorators"


def test_empty_question_returns_400():
    resp = client.post("/api/chat", json={"question": "   "})
    assert resp.status_code == 400
