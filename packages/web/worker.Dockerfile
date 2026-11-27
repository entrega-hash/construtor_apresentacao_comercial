FROM node:24-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates chromium chromium-sandbox fonts-liberation python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
COPY packages/templates/package.json packages/templates/pnpm-lock.yaml packages/templates/
COPY packages/brand/requirements.txt packages/brand/

RUN corepack pnpm@9.15.9 install --prod --frozen-lockfile \
    && corepack pnpm@9.15.9 --dir packages/templates install --frozen-lockfile \
    && python3 -m venv /opt/engine-python \
    && /opt/engine-python/bin/python -m pip install --no-cache-dir -r packages/brand/requirements.txt

COPY packages/templates/ packages/templates/
COPY packages/engine/ packages/engine/
COPY packages/web/engine-bridge.mjs packages/web/worker.mjs packages/web/
COPY knowledge/archetypes/ knowledge/archetypes/

RUN corepack pnpm@9.15.9 --dir packages/templates build \
    && corepack pnpm@9.15.9 --dir packages/templates prune --prod \
    && mkdir /data \
    && chown node:node /data

ENV ENGINE_CHROME=/usr/bin/chromium \
    ENGINE_PYTHON=/opt/engine-python/bin/python \
    PRESENTATION_WORKER_DATA=/data

USER node
CMD ["node", "packages/web/worker.mjs"]
