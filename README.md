# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.
Run the tests: `pip install pytest && pytest -q`. Three tests fail today. See `ISSUE.md`.

## Frontend

Serve the repository root with any static HTTP server, then open its `index.html` (for example, `python -m http.server 8000`). The page reads `data/jobs.json` and filters fresher roles in the browser.
