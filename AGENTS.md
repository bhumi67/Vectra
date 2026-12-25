# Project Rules

## NEVER

- Modify backend Python logic (`src/` directory)
- Train models or generate `.pkl` model files
- Change `data/processed/` artifacts (vectorizer, train/test splits)

## ONLY TOUCH

- `api/` — thin FastAPI wrapper (connects to existing functions)
- `vectra-dashboard/` — Next.js frontend
- `docs/` — documentation
- `Makefile` — build/run commands

## Data Flow

```
User → Frontend → FastAPI (api/) → route_ticket() (src/) → Response
                                  ↓
                    data/prediction_history.csv (append only)
```
