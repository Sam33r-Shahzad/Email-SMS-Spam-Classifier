import sys
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BACKEND_DIR.parent

if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import ClassifierState, create_app
from app.classifier import SpamClassifier
from app.config import Settings
from app.preprocessing import ensure_nltk_resources

SPAM_SAMPLE = "WINNER!! You have been selected to receive a free prize. Call now to claim your cash award, text WIN to 80086."
HAM_SAMPLE = "Hey, are we still meeting for lunch tomorrow? Let me know what time works for you."


@pytest.fixture(scope="session")
def settings() -> Settings:
    ensure_nltk_resources()
    return Settings()


@pytest.fixture(scope="session")
def classifier(settings: Settings) -> SpamClassifier:
    return SpamClassifier.from_files(
        settings.vectorizer_path, settings.model_path, settings.top_words_limit
    )


@pytest.fixture()
def client(settings: Settings, classifier: SpamClassifier):
    app = create_app(settings, ClassifierState(classifier=classifier))
    app.config["TESTING"] = True
    return app.test_client()


@pytest.fixture()
def unavailable_client(settings: Settings):
    state = ClassifierState(classifier=None, error="Artifact not found")
    app = create_app(settings, state)
    app.config["TESTING"] = True
    return app.test_client()
