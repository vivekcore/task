import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import {
  deleteSavedJob,
  findJob,
  loadJobs,
  loadSavedJobs,
  searchJobs,
  saveJob,
} from "../lib/jobs.js";
import { createApp } from "../server.js";

let originalJobs;
let originalSavedJobs;

before(async () => {
  originalJobs = await readFile("jobs.json", "utf8");
  originalSavedJobs = await readFile("saved_jobs.json", "utf8");
});

beforeEach(async () => {
  await writeFile("jobs.json", originalJobs);
  await writeFile("saved_jobs.json", originalSavedJobs);
});

after(async () => {
  await writeFile("jobs.json", originalJobs);
  await writeFile("saved_jobs.json", originalSavedJobs);
});

test("loads the jobs file", async () => {
  const jobs = await loadJobs();
  assert.ok(jobs.length >= 8);
  assert.ok(jobs.every((j) => j.id && j.title));
});

test("search matches title, company and place, ignoring case", async () => {
  const jobs = await loadJobs();
  assert.deepEqual(searchJobs(jobs, "intern").length, jobs.length);
  assert.deepEqual(searchJobs(jobs, "REMOTE").map((j) => j.id), ["j1", "j3", "j6", "j8"]);
  assert.deepEqual(searchJobs(jobs, "kosha").map((j) => j.id), ["j4"]);
  assert.equal(searchJobs(jobs, "").length, jobs.length);
});

test("findJob returns null for an unknown id", async () => {
  const jobs = await loadJobs();
  assert.equal(findJob(jobs, "j2").company, "Kite Learning");
  assert.equal(findJob(jobs, "nope"), null);
});

test("saves a job once and rejects unknown ids", async () => {
  const jobs = await loadJobs();
  const result = await saveJob(jobs, "j1");

  assert.equal(result.status, 200);
  assert.equal((await loadSavedJobs()).some((job) => job.id === "j1"), true);

  const duplicate = await saveJob(jobs, "j1");
  assert.equal(duplicate.status, 409);
  assert.equal((await loadSavedJobs()).filter((job) => job.id === "j1").length, 1);

  const unknown = await saveJob(jobs, "nope");
  assert.equal(unknown.status, 404);
  assert.equal(unknown.message, "Unknown job id");
});

test("deletes a saved job and reports unknown ids", async () => {
  const removed = await deleteSavedJob("j2");
  assert.deepEqual(removed, { status: 200, message: "Removed" });
  assert.equal((await loadSavedJobs()).some((job) => job.id === "j2"), false);

  const unknown = await deleteSavedJob("nope");
  assert.equal(unknown.status, 404);
});

test("POST /api/saved accepts jobId and saves the job", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const address = server.address();

  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/saved`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobId: "j1" }),
    });

    assert.equal(response.status, 200);
    assert.equal((await loadSavedJobs()).some((job) => job.id === "j1"), true);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});


