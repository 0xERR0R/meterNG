.PHONY: help buildFrontend testE2E buildWebCI runE2E run resetData
.DEFAULT_GOAL := help

DOCKER_IMAGE_NAME="spx01/meterng"
GITCOMMIT := $(shell git rev-parse --short HEAD)
BUILD_TIME=$(shell date '+%Y%m%d-%H%M%S')
GOOS=linux

all: buildFrontend buildBackend ## Build the final binary, include web frontend

run: export METER_HOST ?= 127.0.0.1
run: export METER_PORT ?= 8080
run: export METER_LABEL ?= Local Development
run: export METER_METERS ?= Water (m³), Gas (m³), Electricity (kWh)
run: web/app/www/index.html ## Start the local development server
	export METER_DB_PATH="$${METER_DB_PATH:-.data/meterng.db}"; \
	mkdir -p "$$(dirname "$$METER_DB_PATH")" && go run .

web/app/node_modules/.installed: web/app/package.json web/app/package-lock.json
	npm --prefix web/app ci --no-audit
	touch $@

web/app/www/index.html: web/app/node_modules/.installed web/app/angular.json web/app/tsconfig*.json $(shell find web/app/src)
	npm --prefix web/app run build -- --configuration production

resetData: ## Delete the default local database (stop the server first)
	rm -f .data/meterng.db .data/meterng.db-journal .data/meterng.db-wal .data/meterng.db-shm

buildBackend: *.go ## Build backend (GO part)
	go build -ldflags="-w -s -X github.com/0xERR0R/meterNG/internal/config.GitRevision=$(GITCOMMIT) -X github.com/0xERR0R/meterNG/internal/config.BuildTime=$(BUILD_TIME)" -o dist/meterNG

buildFrontend: buildWebCI ## Build frontend (Angular part)

testBackend: ## Run backend tests
	go test -v -cover $(shell go list ./...)

buildWebCI:
	npm --prefix web/app ci --no-audit
	npm --prefix web/app run build -- --configuration production

testE2E: buildWebCI ## Exercise the production UI and Go server in headless Chromium
	$(MAKE) runE2E

runE2E: ## Run browser tests against the existing frontend build
	npm --prefix web/app/e2e ci --no-audit
	npm --prefix web/app/e2e run browser -- $(PLAYWRIGHT_INSTALL_FLAGS)
	go test -tags=e2e -count=1 -v -run '^TestE2E$$' .

buildDockerImages: ## Build docker images
	docker build --network=host --build-arg opts="GOARCH=amd64" --pull --tag ${DOCKER_IMAGE_NAME}:amd64 .

dockerManifestAndPush: ## create manifest for multi arch image and push to docker hub
	docker push ${DOCKER_IMAGE_NAME}:arm32v6
	docker push ${DOCKER_IMAGE_NAME}:amd64
	docker manifest create ${DOCKER_IMAGE_NAME} ${DOCKER_IMAGE_NAME}:amd64 ${DOCKER_IMAGE_NAME}:arm32v6
	docker manifest annotate ${DOCKER_IMAGE_NAME} ${DOCKER_IMAGE_NAME}:arm32v6 --os linux --arch arm
	docker manifest push --purge ${DOCKER_IMAGE_NAME}

help:  ## Shows help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'
