.PHONY: build dev test test-run typecheck clean release-snapshot

# Build variables
BINARY_NAME := statsmcp
VERSION := $(shell git describe --tags --always --dirty 2>/dev/null || echo "dev")

# Development
dev:
	bun run dev

# Build the binary
build:
	bun build src/index.ts --compile --outfile $(BINARY_NAME)
	chmod +x $(BINARY_NAME)

# Run tests in watch mode
test:
	bun run test

# Run tests once
test-run:
	bun run test:run

# Type check
typecheck:
	bun run typecheck

# Clean build artifacts
clean:
	rm -f $(BINARY_NAME)
	rm -rf dist/
	rm -rf node_modules/

# Install dependencies
install:
	bun install

# Create a release tag
# Usage: make release-tag VERSION=v1.0.0
release-tag:
	@if [ -z "$(VERSION)" ]; then echo "Usage: make release-tag VERSION=v1.0.0"; exit 1; fi
	git tag -a $(VERSION) -m "Release $(VERSION)"
	git push origin $(VERSION)

# Test the binary startup time
benchmark:
	@echo "Building binary..."
	@bun build src/index.ts --compile --outfile $(BINARY_NAME)
	@chmod +x $(BINARY_NAME)
	@echo "Testing startup time..."
	@START=$$(date +%s%N); \
	timeout 1s ./$(BINARY_NAME) & PID=$$!; \
	sleep 0.1; \
	kill $$PID 2>/dev/null || true; \
	END=$$(date +%s%N); \
	DURATION=$$(( (END - START) / 1000000 )); \
	echo "Startup time: $${DURATION}ms"
