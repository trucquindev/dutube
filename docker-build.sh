#!/bin/sh
set -a
source .env.local
set +a

docker build \
  --build-arg DATABASE_URL="$DATABASE_URL" \
  --build-arg CLERK_SECRET_KEY="$CLERK_SECRET_KEY" \
  --build-arg NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" \
  --build-arg UPSTASH_REDIS_REST_URL="$UPSTASH_REDIS_REST_URL" \
  --build-arg UPSTASH_REDIS_REST_TOKEN="$UPSTASH_REDIS_REST_TOKEN" \
  -t dutube .
