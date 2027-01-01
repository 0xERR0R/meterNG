.PHONY: help testE2E buildWebCI runE2E
.DEFAULT_GOAL := help

DOCKER_IMAGE_NAME="spx01/meterng"
GITCOMMIT := $(shell git rev-parse --short HEAD)
BUILD_TIME=$(shell date '+%Y%m%d-%H%M%S')
GOOS=linux

all: buildFrontend buildBackend ## Build the final binary, include web frontend

buildBackend: *.go ## Build backend (GO part)
	go build -ldflags="-w -s -X github.com/0xERR0R/meterNG/internal/config.GitRevision=$(GITCOMMIT) -X github.com/0xERR0R/meterNG/internal/config.BuildTime=$(BUILD_TIME)" -o dist/meterNG

buildFrontend:  ## Build frontend (Angular part)
	cd web/app && npm install && ionic build --prod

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
