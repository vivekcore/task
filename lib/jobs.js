// Reading and filtering the jobs. Pure functions, so they are easy to test.
import { readFile, writeFile } from "node:fs/promises";

export async function loadJobs(
  path = new URL("../jobs.json", import.meta.url),
) {
  const raw = await readFile(path, "utf8");
  return JSON.parse(raw);
}

/** Jobs whose title, company or location contains the search words. */
export function searchJobs(jobs, query) {
  const q = String(query ?? "")
    .trim()
    .toLowerCase();
  if (!q) return jobs;
  return jobs.filter((j) =>
    [j.title, j.company, j.location].some((f) =>
      String(f).toLowerCase().includes(q),
    ),
  );
}

export function findJob(jobs, id) {
  return jobs.find((j) => j.id === id) ?? null;
}

export async function saveJob(jobs, id) {
  try {
    const job = findJob(jobs, id);
    if (!job) {
      return { status: 404, message: "Unknown job id" };
    }
    const file = JSON.parse(await readFile("saved_jobs.json", "utf-8"));
    const isExist = file.find((j) => j.id === id);
    if (isExist) {
      return { status: 409, message: "Already Exist" };
    }
    job.saved = true;
    file.push(job);
    await writeFile("saved_jobs.json", JSON.stringify(file, null, 2));

    //update saved state of job in orignal data
    const alljobs = JSON.parse(await readFile("jobs.json", "utf-8"));
    const filtered = alljobs.filter((j) => j.id !== id);
    filtered.push(job);
    filtered.sort((a, b) =>
      a.id.localeCompare(b.id, undefined, { numeric: true }),
    );
    await writeFile("jobs.json", JSON.stringify(filtered, null, 2));
    return { status: 200, file };
  } catch (error) {
    console.log(error);
    return { status: 500, message: "Server Error try again later" };
  }
}

export async function getbody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString());
}

export async function loadSavedJobs() {
  const jobs = JSON.parse(await readFile("saved_jobs.json", "utf-8"));
  return jobs;
}

export async function deleteSavedJob(id) {
  const data = JSON.parse(await readFile("saved_jobs.json", "utf-8"));
  if (!data.some((job) => job.id === id)) {
    return { status: 404, message: "Unknown saved job id" };
  }
  const filteredData = data.filter((d) => d.id !== id);
  await writeFile("saved_jobs.json", JSON.stringify(filteredData, null, 2));

  const alljobs = JSON.parse(await readFile("jobs.json", "utf-8"));
  const job = alljobs.find((j) => j.id === id);
  const filterJobs = alljobs.filter((j) => j.id !== id);
  if (job) {
    job.saved = false;
    filterJobs.push(job);
  }
  filterJobs.sort((a, b) =>
    a.id.localeCompare(b.id, undefined, { numeric: true }),
  );
  await writeFile("jobs.json", JSON.stringify(filterJobs, null, 2));
  return { status: 200, message: "Removed" };
}
