const list = document.getElementById("jobs");
const saveList = document.getElementById("savedJobs")
const search = document.getElementById("search");

async function show(query = "") {
  const res = await fetch(`/api/jobs?q=${encodeURIComponent(query)}`);
  const jobs = await res.json();
  const sorted = [...jobs].sort((a, b) => a.saved - b.saved);
  list.innerHTML = "";
  for (const job of sorted) {
    const li = document.createElement("li");
    const btn = document.createElement("button")
    if(job.saved === true) {
      btn.innerText = "Saved"
      btn.disabled = true;
    }
    else{
      btn.innerText = "Save"
    }
      li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
      li.style.display = "flex"
      li.style.justifyContent = "space-between"
      li.appendChild(btn)
      list.append(li);
  
    btn.addEventListener("click", () => saveJob(job.id))
  }
}
async function saveJob(id) {
  await fetch(`api/saved`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({id:id}),
  })
  getSavedJobs()
}

async function removeJob(id) {
   await fetch(`api/saved/${id}`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
  })
   getSavedJobs();
}

async function getSavedJobs() {
  const res = await fetch(`api/saved`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  })
  const jobs = await res.json();
  saveList.innerHTML = ""
  if(jobs.length === 0) {
    const h2 = document.createElement("h2");
    h2.innerText = "You have not saved any job yet!"
    saveList.appendChild(h2)
    show()
    return;
  }
  for (const job of jobs) {
    const li = document.createElement("li");
    const btn = document.createElement("button")
    btn.innerText = "Delete"
    li.textContent = `${job.title} at ${job.company}, ${job.location}. Rs ${job.stipend.toLocaleString("en-IN")} a month.`;
    li.style.display = "flex"
    li.style.justifyContent = "space-between"
    li.appendChild(btn)
    saveList.append(li);
    btn.addEventListener("click", () => removeJob(job.id))
  }
  show()

}


search.addEventListener("input", () => show(search.value));
show();
getSavedJobs()
