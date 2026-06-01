# Faattsoo ML Service

FastAPI service owned by Nx as `ml-service`.

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
nx serve ml-service
```

Endpoints:

- `GET /health`
- `POST /predict` with `{ "features": [142, 128, 0, 1] }`
