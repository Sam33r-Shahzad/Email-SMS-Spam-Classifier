import string
from functools import lru_cache

import nltk
from nltk.corpus import stopwords
from nltk.stem.porter import PorterStemmer

NLTK_RESOURCES = {
    "punkt": "tokenizers/punkt",
    "punkt_tab": "tokenizers/punkt_tab",
    "stopwords": "corpora/stopwords",
}

_stemmer = PorterStemmer()
_punctuation = set(string.punctuation)


def ensure_nltk_resources() -> None:
    for name, resource_path in NLTK_RESOURCES.items():
        try:
            nltk.data.find(resource_path)
        except LookupError:
            nltk.download(name, quiet=True)


@lru_cache(maxsize=1)
def _english_stopwords() -> frozenset[str]:
    return frozenset(stopwords.words("english"))


def transform_text(text: str) -> str:
    stop_words = _english_stopwords()
    tokens = nltk.word_tokenize(text.lower())
    kept = [
        token
        for token in tokens
        if token.isalnum() and token not in stop_words and token not in _punctuation
    ]
    return " ".join(_stemmer.stem(token) for token in kept)
