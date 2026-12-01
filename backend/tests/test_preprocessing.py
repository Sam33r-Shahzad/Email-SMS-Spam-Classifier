import csv

from app.preprocessing import transform_text

from conftest import REPO_ROOT

SAMPLE_SIZE = 500


def _load_rows():
    with (REPO_ROOT / "Dataset" / "cleaned_spam.csv").open(encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        return [row for _, row in zip(range(SAMPLE_SIZE), reader)]


def test_transform_text_matches_training_output(settings):
    rows = _load_rows()
    assert rows
    mismatches = [
        row["text"] for row in rows if transform_text(row["text"]) != row["transformed_text"]
    ]
    assert mismatches == []


def test_transform_text_removes_stopwords_and_punctuation(settings):
    assert transform_text("I am LOVING this!!!") == "love"


def test_transform_text_handles_only_stopwords(settings):
    assert transform_text("the and of to") == ""
