![Docker Image CI](https://github.com/0xERR0R/meterNG/workflows/Docker%20Image%20CI/badge.svg)
[![Dependabot Status](https://api.dependabot.com/badges/status?host=github&repo=0xERR0R/meterNG)](https://dependabot.com)


# meterNG

meterNG is a small tool with web UI to record meter readings in a household and track consumptions. This application does not need any cloud for data storage or synchronization.

## Features

- Web UI to record new meter readings, optimized for mobile usage
- Charts in Web UI with consumption over a certain period
- Import and Export to/from a CSV file
- periodical mail with CSV file as backup (Mail configuration necessary, see below)
- periodical reminder mail if X days elapsed since last reading date (Mail configuration necessary, see below)

## Run locally

With the prerequisites listed under [Build and test](#build-and-test), run `make run`
from the repository root and open http://localhost:8080. The first run installs
locked frontend dependencies and builds the UI. Restart with Ctrl+C and `make run`
to pick up changes. Unchanged frontend builds are reused.

`make run` binds to `127.0.0.1` by default (`METER_HOST`). The default label
is `Local Development` with Water, Gas and Electricity meters.
Scheduled backup and reminder emails are skipped unless an SMTP host is configured.
Override settings using environment variables or Make arguments, for example:

```sh
make run METER_PORT=9090 METER_LABEL=Home METER_METERS="Water (m³), Solar (kWh)"
```

Readings persist in `.data/meterng.db`. Stop the server before running
`make resetData` to delete this default local database. To use a different file,
set `METER_DB_PATH`; `make run` creates its parent directory. Running the binary
directly defaults to `/data/meterng.db` and requires a writable parent directory.

## Build and test

Use Go, Node.js 24.15 or later in the 24.x line, npm and Make. Run `make all`
to build `dist/meterNG` with the web UI embedded. The build uses the Angular
CLI installed from `web/app/package-lock.json`.

After the build, run `npm --prefix web/app run lint` and
`npm --prefix web/app test -- --configuration ci` for frontend checks.

### End-to-end tests

Run `make testE2E` from the repository root.
It installs locked dependencies, builds the production frontend and downloads
Playwright's headless Chromium. On Linux, Chromium also needs its system libraries.

The Go test starts the application router on a random loopback port with Water
and Electricity meters and a temporary SQLite database. Each scenario imports
its own data. The tests exercise entry, validation, filtering, charts, deletion
and CSV import/export at a mobile viewport. Scheduled email jobs are not started.

To rerun against the last frontend build, use `go test -tags=e2e -count=1 -v .`.
Failed browser tests leave Playwright traces in `web/app/e2e/test-results/`.

## Usage

Start meterNG with following `docker-compose.yml`

```yaml
version: "2.1"
services:
  meterng:
    image: ghcr.io/0xerr0r/meterng
    container_name: meterng
    restart: unless-stopped
    mem_limit: 30MB
    volumes:
      - database:/data
    environment:
      # comma separated list of meters. Format: meterName(Unit)
      - METER_METERS=Water (m³), Gas (m³)
      # mail configuration
      - METER_EMAIL.RECIPIENT=xxx@gmail.com
      - METER_EMAIL.SENDER=xxx@gmail.com
      - METER_EMAIL.SMTP_HOST=smtp.gmail.com
      - METER_EMAIL.SMTP_PORT=587
      - METER_EMAIL.SMTP_USER=xxx@googlemail.com
      - METER_EMAIL.SMTP_PASSWORD=xxx
      # cron string for backup job
      - METER_TASK.BACKUP.CRON=0 0 7 1 * *
      # cron string for notification job
      - METER_TASK.NOTIFICATION.CRON=0 0 7 * * *
      # Amount of days elapsed since last reading to trigger the email notification
      - METER_TASK.NOTIFICATION.DAYS=7
      # url for record page (used as link in email)
      - METER_TASK.NOTIFICATION.URL=http://external_meter_url/record
      - TZ=Europe/Berlin
volumes:
  database:
```
