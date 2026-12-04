---
layout: post
title: Zero-downtime deploys with Nginx and a health check
description: Start the new version beside the old one, prove it is healthy, then switch traffic with a graceful reload.
date: 2026-11-14 09:00:00 +0000
author: armstrong-asenavi
tags: [devops, nginx]
---
Most deploy outages come from one mistake: traffic is sent to a process that is not ready yet. The fix is simple to describe. Run the new version next to the old one, wait until it answers a health check, then move traffic across.

## The shape of the deploy

Nginx reads its upstream from a small include file. Each release runs on its own port, so two versions can live side by side.

```nginx
# /etc/nginx/conf.d/app-upstream.conf
upstream app {
    server 127.0.0.1:8001 max_fails=2 fail_timeout=5s;
}
```

## The switch script

The script refuses to switch unless the new version becomes healthy within 30 seconds:

```bash
#!/usr/bin/env bash
set -euo pipefail
NEW_PORT="$1"

healthy=false
for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${NEW_PORT}/healthz" >/dev/null; then
    healthy=true; break
  fi
  sleep 1
done
$healthy || { echo "new version never became healthy" >&2; exit 1; }

sed -i "s/server 127\.0\.0\.1:[0-9]*/server 127.0.0.1:${NEW_PORT}/" /etc/nginx/conf.d/app-upstream.conf
nginx -t && nginx -s reload
```

## Why a reload is safe

A reload starts new worker processes with the new config while the old workers finish their in-flight requests. Nobody gets a dropped connection. Once the old workers exit, stop the previous release.

## Make the health check honest

A `/healthz` that always returns 200 proves nothing. Have it check the things the app needs to serve a request, such as a database connection and any required config, and keep it fast.
