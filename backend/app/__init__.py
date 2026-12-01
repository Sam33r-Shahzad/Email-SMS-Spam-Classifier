import logging
from dataclasses import dataclass

from flask import Flask
from flask_cors import CORS

from .classifier import ModelUnavailableError, SpamClassifier
from .config import Settings
from .errors import register_error_handlers
from .preprocessing import ensure_nltk_resources
from .routes import api

logger = logging.getLogger(__name__)


@dataclass
class ClassifierState:
    classifier: SpamClassifier | None
    error: str | None = None


def _load_classifier(settings: Settings) -> ClassifierState:
    try:
        classifier = SpamClassifier.from_files(
            settings.vectorizer_path, settings.model_path, settings.top_words_limit
        )
        return ClassifierState(classifier=classifier)
    except ModelUnavailableError as exc:
        logger.error("Model unavailable: %s", exc)
        return ClassifierState(classifier=None, error=str(exc))


def create_app(settings: Settings | None = None, classifier_state: ClassifierState | None = None) -> Flask:
    settings = settings or Settings()
    ensure_nltk_resources()

    app = Flask(__name__)
    app.config["SETTINGS"] = settings
    app.config["MAX_CONTENT_LENGTH"] = settings.max_input_chars * 8 + 1024
    app.extensions["spam_classifier"] = classifier_state or _load_classifier(settings)

    CORS(app, resources={r"/api/*": {"origins": settings.cors_origins}})
    register_error_handlers(app)
    app.register_blueprint(api)
    return app
