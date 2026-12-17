.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1025 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1025 demo

grafico:
	./bin/ara1025 grafico > assets/grafico.svg

serve:
	./bin/ara1025 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1025 grafico > /tmp/ara1025-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1025-grafico-check.svg
	./bin/ara1025 demo > /dev/null
	./bin/ara1025 monitor exemplo/leituras.json > /dev/null

clean:
	rm -rf node_modules dist
