# Email Spam Classifier

A full-stack web app that classifies an email or text message as spam or a normal (ham) message. It uses a pre-trained TF-IDF vectorizer and Multinomial Naive Bayes model, served by a Flask API, with a React + TypeScript + Tailwind frontend.

## Features
- Paste or type a message and check it, or load an example spam or normal message.
- The verdict, the model's confidence, and the spam probability against the 50% threshold.
- The stemmed words in the message that pushed it toward spam.
- A history of the last 20 checks in the current browser tab, stored in sessionStorage.
- Clear loading, validation, server-offline, and model-unavailable states.

The model was trained on short SMS-style messages, so long or formal emails may be misclassified.

## Project Structure
```
backend/              Flask API (app factory, classifier service, tests)
frontend/             React + TypeScript + Tailwind app (Vite)
models/               Pre-trained model.pkl and vectorizer.pkl
Dataset/              Raw and cleaned SMS spam dataset
data-cleaning.py      Data cleaning and exploration script
model-training.py     Model comparison and training script
docs/                 Plan, status, tech stack, and project intent
```

## Requirements
- Python 3.13 with [uv](https://docs.astral.sh/uv/)
- Node.js 20 or later with npm

## Setup

### Backend
From the repository root:
```
uv venv .venv
uv pip install --python .venv/bin/python -r backend/requirements.txt
```
Skip `uv venv` if `.venv` already exists. The NLTK data the app needs (`punkt`, `punkt_tab`, `stopwords`) is downloaded automatically the first time the app starts.

Configuration is optional. To change the defaults, copy `backend/.env.example` to `backend/.env` and edit the values:

| Variable | Default | Purpose |
|---|---|---|
| `MODEL_PATH` | `../models/model.pkl` | Classifier artifact, relative to `backend/` |
| `VECTORIZER_PATH` | `../models/vectorizer.pkl` | Vectorizer artifact, relative to `backend/` |
| `MAX_INPUT_CHARS` | `10000` | Maximum message length |
| `TOP_WORDS_LIMIT` | `5` | Number of indicative words returned |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origins, comma separated |
| `FLASK_HOST` | `127.0.0.1` | Host to bind to |
| `FLASK_PORT` | `5001` | Port to bind to |

The default port is 5001 because macOS uses port 5000 for AirPlay Receiver.

### Frontend
```
cd frontend
npm install
```
If the API runs somewhere other than `http://127.0.0.1:5001`, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL`.

## Running
Start the backend and the frontend in two terminals.

Terminal 1, from the repository root:
```
cd backend
../.venv/bin/python run.py
```
The API runs at `http://127.0.0.1:5001`.

Terminal 2, from the repository root:
```
cd frontend
npm run dev
```
Open `http://localhost:5173` in a browser.

## API

### `GET /api/health`
Returns `200 {"status": "ok", "model_loaded": true}`, or `503` if the model files could not be loaded.

### `POST /api/predict`
Request:
```
curl -X POST http://127.0.0.1:5001/api/predict \
  -H "Content-Type: application/json" \
  -d '{"text": "WINNER! Claim your free prize now, call 09061701461"}'
```
Example response (values are illustrative):
```json
{
  "label": "spam",
  "is_spam": true,
  "confidence": 0.9731,
  "spam_probability": 0.9731,
  "top_words": [{ "token": "prize", "score": 0.61 }],
  "processed_text": "winner claim free prize call 09061701461"
}
```

Errors use the shape `{"error": {"code": "...", "message": "..."}}`:

| Status | Code | Condition |
|---|---|---|
| 400 | `invalid_json` | Body is missing or is not a JSON object |
| 400 | `invalid_text` | `text` is missing, not a string, or blank |
| 413 | `text_too_long` | `text` is longer than `MAX_INPUT_CHARS` |
| 404 | `not_found` | Unknown route |
| 405 | `method_not_allowed` | Wrong HTTP method |
| 503 | `model_unavailable` | Model files are not loaded |
| 500 | `internal_error` | Unexpected server error |

## Testing
Backend tests, from the repository root:
```
cd backend
../.venv/bin/python -m pytest
```
The tests cover:
- that the API's text cleaning matches `Dataset/cleaned_spam.csv`
- the classifier's predictions and top words
- every API endpoint, error code, and the CORS header

Frontend checks:
```
cd frontend
npx tsc --noEmit -p tsconfig.app.json
npm run lint
npm run build
```
