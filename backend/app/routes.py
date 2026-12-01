from flask import Blueprint, current_app, jsonify, request

from .errors import ApiError

api = Blueprint("api", __name__, url_prefix="/api")


def _classifier_state():
    return current_app.extensions["spam_classifier"]


@api.get("/health")
def health():
    state = _classifier_state()
    if state.classifier is None:
        return jsonify({"status": "unavailable", "model_loaded": False, "error": state.error}), 503
    return jsonify({"status": "ok", "model_loaded": True}), 200


def _extract_text() -> str:
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        raise ApiError(400, "invalid_json", "Request body must be a JSON object.")
    text = payload.get("text")
    if not isinstance(text, str) or not text.strip():
        raise ApiError(400, "invalid_text", "Field 'text' must be a non-empty string.")
    max_chars = current_app.config["SETTINGS"].max_input_chars
    if len(text) > max_chars:
        raise ApiError(413, "text_too_long", f"Text must be at most {max_chars} characters.")
    return text


@api.post("/predict")
def predict():
    state = _classifier_state()
    if state.classifier is None:
        raise ApiError(503, "model_unavailable", "The classification model is not available.")
    text = _extract_text()
    prediction = state.classifier.predict(text)
    return jsonify(prediction.to_dict()), 200
