import logging
import pickle
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np

from .preprocessing import transform_text

logger = logging.getLogger(__name__)

HAM_CLASS = 0
SPAM_CLASS = 1


class ModelUnavailableError(RuntimeError):
    pass


@dataclass(frozen=True)
class IndicativeWord:
    token: str
    score: float


@dataclass(frozen=True)
class Prediction:
    label: str
    is_spam: bool
    confidence: float
    spam_probability: float
    processed_text: str
    top_words: list[IndicativeWord] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "label": self.label,
            "is_spam": self.is_spam,
            "confidence": round(self.confidence, 4),
            "spam_probability": round(self.spam_probability, 4),
            "top_words": [
                {"token": word.token, "score": round(word.score, 4)} for word in self.top_words
            ],
            "processed_text": self.processed_text,
        }


def _load_pickle(path: Path):
    with path.open("rb") as handle:
        return pickle.load(handle)


class SpamClassifier:
    def __init__(self, vectorizer, model, top_words_limit: int = 5):
        classes = list(getattr(model, "classes_", []))
        if classes != [HAM_CLASS, SPAM_CLASS]:
            raise ModelUnavailableError(f"Unexpected model classes: {classes}")
        self._vectorizer = vectorizer
        self._model = model
        self._top_words_limit = top_words_limit
        self._feature_names = vectorizer.get_feature_names_out()
        log_probs = model.feature_log_prob_
        self._spam_weights = log_probs[SPAM_CLASS] - log_probs[HAM_CLASS]

    @classmethod
    def from_files(cls, vectorizer_path: Path, model_path: Path, top_words_limit: int = 5) -> "SpamClassifier":
        for path in (vectorizer_path, model_path):
            if not path.is_file():
                raise ModelUnavailableError(f"Artifact not found: {path}")
        try:
            vectorizer = _load_pickle(vectorizer_path)
            model = _load_pickle(model_path)
        except Exception as exc:
            raise ModelUnavailableError(f"Failed to load artifacts: {exc}") from exc
        return cls(vectorizer, model, top_words_limit)

    def predict(self, text: str) -> Prediction:
        processed = transform_text(text)
        features = self._vectorizer.transform([processed])
        probabilities = self._model.predict_proba(features)[0]
        spam_probability = float(probabilities[SPAM_CLASS])
        is_spam = spam_probability >= 0.5
        confidence = spam_probability if is_spam else 1.0 - spam_probability
        return Prediction(
            label="spam" if is_spam else "ham",
            is_spam=is_spam,
            confidence=confidence,
            spam_probability=spam_probability,
            processed_text=processed,
            top_words=self._indicative_words(features),
        )

    def _indicative_words(self, features) -> list[IndicativeWord]:
        row = features.tocsr()
        indices = row.indices
        if indices.size == 0:
            return []
        scores = row.data * self._spam_weights[indices]
        order = np.argsort(-scores)
        words = []
        for position in order:
            score = float(scores[position])
            if score <= 0:
                break
            words.append(IndicativeWord(str(self._feature_names[indices[position]]), score))
            if len(words) >= self._top_words_limit:
                break
        return words
