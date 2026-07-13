# QueueOS Enhanced

This is the upgraded version of `distributed-job-queue-platform`.

## What changed

- New QueueOS visual identity and responsive operations cockpit
- Dedicated Control Room, Job Registry, and System Health views
- Search and status filtering for workloads
- Functional create-job dialog wired to the existing API
- Job pause, resume, retry, and cancel controls
- Live queue topology, throughput, outcome, and service-health panels
- Improved login experience and mobile navigation
- Valid bootstrap account email (`admin@queueplatform.dev`)

## Run

From this project directory:

```powershell
docker compose down
docker compose up --build -d
docker compose ps
```

Open <http://localhost:8080>.

Login:

```text
Email: admin@queueplatform.dev
Password: Admin12345!
```

If the browser shows an older bundle, press `Ctrl+F5`.

## Copy over the original project

After extracting this package, copy its contents into the original folder:

```powershell
Copy-Item -Path ".\*" -Destination "C:\Users\ASUS\Desktop\Projects\distributed-job-queue-platform" -Recurse -Force
```

Then rebuild with Docker using the commands above.
