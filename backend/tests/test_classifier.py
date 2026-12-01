from conftest import HAM_SAMPLE, SPAM_SAMPLE


def test_spam_sample_is_spam(classifier):
    result = classifier.predict(SPAM_SAMPLE)
    assert result.label == "spam"
    assert result.is_spam is True
    assert result.confidence == result.spam_probability


def test_ham_sample_is_ham(classifier):
    result = classifier.predict(HAM_SAMPLE)
    assert result.label == "ham"
    assert result.is_spam is False
    assert abs(result.confidence - (1 - result.spam_probability)) < 1e-9


def test_probabilities_in_range(classifier):
    for text in (SPAM_SAMPLE, HAM_SAMPLE):
        result = classifier.predict(text)
        assert 0.0 <= result.spam_probability <= 1.0
        assert 0.5 <= result.confidence <= 1.0


def test_top_words_sorted_positive_and_limited(classifier, settings):
    words = classifier.predict(SPAM_SAMPLE).top_words
    assert 0 < len(words) <= settings.top_words_limit
    scores = [word.score for word in words]
    assert scores == sorted(scores, reverse=True)
    assert all(score > 0 for score in scores)


def test_empty_after_preprocessing_has_no_top_words(classifier):
    result = classifier.predict("the and of to")
    assert result.processed_text == ""
    assert result.top_words == []
    assert result.label in {"spam", "ham"}
