# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server and JSON API.
- `lib/jobs.js`: loading, searching, saving, and removing jobs.
- `jobs.json`: the available jobs and their saved state.
- `saved_jobs.json`: the jobs that remain saved across page reloads.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Saved jobs implementation

The page provides a save button for each available job and a separate saved jobs
list. Saved jobs can be removed from the list, and saving the same job again
does not create a duplicate.

### API

- `GET /api/jobs?q=`: list jobs, optionally filtered by title, company, or location.
- `POST /api/saved`: save a job from `{ "jobId": "j1" }`.
- `GET /api/saved`: list the saved jobs.
- `DELETE /api/saved/:jobId`: remove a saved job.

Unknown job IDs return a clear 404 response, and duplicate saves return a 409
response. Saving or removing a job updates both `saved_jobs.json` and the saved
state in `jobs.json`, so saved jobs persist after a page reload.

### Tests

The Node built-in test runner covers job loading and search behavior, saving,
duplicate and unknown IDs, removal, and the saved-jobs API endpoint.
