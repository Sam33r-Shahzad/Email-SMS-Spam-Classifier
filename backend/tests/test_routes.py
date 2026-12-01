from conftest import HAM_SAMPLE, SPAM_SAMPLE


def _error_code(response):
    return response.get_json()["error"]["code"]


def test_health_ok(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {"status": "ok", "model_loaded": True}


def test_health_unavailable(unavailable_client):
    response = unavailable_client.get("/api/health")
    assert response.status_code == 503
    body = response.get_json()
    assert body["model_loaded"] is False
    assert body["status"] == "unavailable"
    assert body["error"]


def test_predict_spam(client):
    response = client.post("/api/predict", json={"text": SPAM_SAMPLE})
    assert response.status_code == 200
    body = response.get_json()
    assert body["label"] == "spam"
    assert body["is_spam"] is True
    assert set(body) == {"label", "is_spam", "confidence", "spam_probability", "top_words", "processed_text"}
    assert all(set(word) == {"token", "score"} for word in body["top_words"])


def test_predict_ham(client):
    response = client.post("/api/predict", json={"text": HAM_SAMPLE})
    assert response.status_code == 200
    assert response.get_json()["label"] == "ham"


def test_predict_missing_body(client):
    response = client.post("/api/predict")
    assert response.status_code == 400
    assert _error_code(response) == "invalid_json"


def test_predict_malformed_json(client):
    response = client.post("/api/predict", data="{not json", content_type="application/json")
    assert response.status_code == 400
    assert _error_code(response) == "invalid_json"


def test_predict_non_object_json(client):
    response = client.post("/api/predict", json=["text"])
    assert response.status_code == 400
    assert _error_code(response) == "invalid_json"


def test_predict_missing_text(client):
    response = client.post("/api/predict", json={})
    assert response.status_code == 400
    assert _error_code(response) == "invalid_text"


def test_predict_non_string_text(client):
    response = client.post("/api/predict", json={"text": 123})
    assert response.status_code == 400
    assert _error_code(response) == "invalid_text"


def test_predict_whitespace_text(client):
    response = client.post("/api/predict", json={"text": "   \n\t "})
    assert response.status_code == 400
    assert _error_code(response) == "invalid_text"


def test_predict_text_too_long(client, settings):
    response = client.post("/api/predict", json={"text": "a" * (settings.max_input_chars + 1)})
    assert response.status_code == 413
    assert _error_code(response) == "text_too_long"


def test_predict_text_at_limit(client, settings):
    response = client.post("/api/predict", json={"text": "a" * settings.max_input_chars})
    assert response.status_code == 200


def test_predict_oversized_body(client, settings):
    response = client.post(
        "/api/predict",
        data='{"text": "' + "a" * (settings.max_input_chars * 10) + '"}',
        content_type="application/json",
    )
    assert response.status_code == 413
    assert _error_code(response) == "text_too_long"


def test_predict_only_stopwords(client):
    response = client.post("/api/predict", json={"text": "the and of to"})
    assert response.status_code == 200
    assert response.get_json()["top_words"] == []


def test_predict_model_unavailable(unavailable_client):
    response = unavailable_client.post("/api/predict", json={"text": SPAM_SAMPLE})
    assert response.status_code == 503
    assert _error_code(response) == "model_unavailable"


def test_method_not_allowed(client):
    response = client.get("/api/predict")
    assert response.status_code == 405
    assert _error_code(response) == "method_not_allowed"


def test_not_found(client):
    response = client.get("/api/unknown")
    assert response.status_code == 404
    assert _error_code(response) == "not_found"


def test_internal_error(client, monkeypatch, classifier):
    def explode(_text):
        raise RuntimeError("boom")

    monkeypatch.setattr(classifier, "predict", explode)
    response = client.post("/api/predict", json={"text": SPAM_SAMPLE})
    assert response.status_code == 500
    assert _error_code(response) == "internal_error"


def test_cors_header_for_frontend_origin(client):
    response = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    assert response.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"
