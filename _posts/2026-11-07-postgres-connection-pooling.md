---
layout: post
title: "Why your app falls over at 100 users: Postgres connection pooling"
description: Every Postgres connection is a process. Here is how to see the problem, and how PgBouncer fixes it.
date: 2026-11-07 09:00:00 +0000
author: armstrong-asenavi
tags: [postgres, databases]
---
A new app works fine in development, then starts throwing "too many clients" errors the moment real traffic arrives. The cause is usually not slow queries. It is connections.

## What a connection costs

Postgres starts a separate backend process for every client connection, and each one uses memory. The default limit is 100, so an app with a few dozen web workers, each holding several connections, can hit it quickly.

Check how many you have and what they are doing:

```sql
SHOW max_connections;

SELECT state, count(*)
FROM pg_stat_activity
GROUP BY state
ORDER BY count DESC;
```

If most rows are `idle`, you are holding connections you are not using.

## Put a pooler in front

PgBouncer accepts thousands of client connections and shares a small number of real database connections between them.

```ini
[databases]
app = host=127.0.0.1 port=5432 dbname=app

[pgbouncer]
listen_port = 6432
pool_mode = transaction
default_pool_size = 20
max_client_conn = 1000
auth_type = scram-sha-256
auth_file = /etc/pgbouncer/userlist.txt
```

Point your app at port 6432 instead of 5432. Twenty real connections can now serve a thousand clients.

## Transaction mode has rules

In `transaction` mode a client may get a different server connection for each transaction, so anything that lives on one session can break: `SET` commands, advisory locks, and `LISTEN`. Recent PgBouncer versions can also track protocol-level prepared statements through the `max_prepared_statements` setting. If you need session features, use `session` pool mode for those services only.
