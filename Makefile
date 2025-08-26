# BracketBid Makefile
.PHONY: help build dev up down clean logs shell-api shell-web test lint

# Variables
DOCKER_COMPOSE = docker-compose
KUBECTL = kubectl
NAMESPACE = bracketbid

# Default target
help: ## Show this help message
	@echo "BracketBid Development Commands"
	@echo "==============================="
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2 } /^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Development
dev: ## Start development servers (Vue + API with hot reload)
	cd apps/web && npm run dev &
	cd apps/api && npm run dev

install: ## Install dependencies for all apps
	cd apps/web && npm install
	cd apps/api && npm install

build-images: ## Build Docker images
	$(DOCKER_COMPOSE) build

##@ Docker Compose
up: ## Start all services with Docker Compose
	$(DOCKER_COMPOSE) up -d

down: ## Stop all services
	$(DOCKER_COMPOSE) down

logs: ## View logs from all services
	$(DOCKER_COMPOSE) logs -f

logs-api: ## View API logs
	$(DOCKER_COMPOSE) logs -f api

logs-web: ## View web app logs
	$(DOCKER_COMPOSE) logs -f web

shell-api: ## Shell into API container
	$(DOCKER_COMPOSE) exec api sh

shell-web: ## Shell into web container
	$(DOCKER_COMPOSE) exec web sh

clean: ## Clean up containers, volumes, and images
	$(DOCKER_COMPOSE) down -v --rmi all

##@ Kubernetes
k8s-apply: ## Deploy to Kubernetes
	$(KUBECTL) apply -k k8s/

k8s-delete: ## Delete from Kubernetes
	$(KUBECTL) delete -k k8s/

k8s-status: ## Check Kubernetes deployment status
	$(KUBECTL) get pods -n $(NAMESPACE)
	$(KUBECTL) get services -n $(NAMESPACE)
	$(KUBECTL) get ingress -n $(NAMESPACE)

k8s-logs-api: ## View API pod logs in Kubernetes
	$(KUBECTL) logs -n $(NAMESPACE) -l app=api -f

k8s-logs-web: ## View web pod logs in Kubernetes
	$(KUBECTL) logs -n $(NAMESPACE) -l app=web -f

k8s-shell-api: ## Shell into API pod
	$(KUBECTL) exec -n $(NAMESPACE) -it deployment/api -- sh

k8s-shell-web: ## Shell into web pod
	$(KUBECTL) exec -n $(NAMESPACE) -it deployment/web -- sh

##@ Database
db-migrate: ## Run database migrations
	cd apps/api && npm run migrate

db-seed: ## Seed database with sample data
	@echo "Database seeding not implemented yet"

##@ Testing & Quality
test: ## Run all tests
	cd apps/web && npm test
	cd apps/api && npm test

lint: ## Run linters
	cd apps/web && npm run lint
	cd apps/api && npm run lint

##@ Utility
clean-node: ## Clean all node_modules
	rm -rf apps/web/node_modules
	rm -rf apps/api/node_modules

reset: clean-node install ## Reset project (clean and reinstall)

size: ## Show Docker image sizes
	docker images | grep bracketbid