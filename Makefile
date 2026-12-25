.PHONY: help install api frontend build clean dev

help:
	@echo ""
	@echo "  Vectra — Support Ticket Intelligence Dashboard"
	@echo "  ==============================================="
	@echo ""
	@echo "  make install     Install all dependencies"
	@echo "  make dev         Install + start everything"
	@echo "  make api         Start FastAPI backend only"
	@echo "  make frontend    Start Next.js frontend only"
	@echo "  make build       Build production frontend"
	@echo "  make clean       Remove node_modules + __pycache__"
	@echo ""

install:
	python -m pip install -r requirements.txt
	python -m pip install -r api/requirements.txt
	cd vectra-dashboard && npm ci

dev: install
	@echo "Starting Vectra (API :8000, Frontend :3000)..."
	@make api & make frontend

api:
	cd api && python -m uvicorn main:app --reload --port 8000

frontend:
	cd vectra-dashboard && npm run dev

build:
	cd vectra-dashboard && npm run build

clean:
	rm -rf vectra-dashboard/node_modules vectra-dashboard/.next
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
