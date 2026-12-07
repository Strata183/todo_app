function disableCheckBox(id) {
  const element = document.getElementById(`completed_${id}`)
  if (element) {
    element.disabled = true
  }
}

function enableCheckBox(id) {
  const element = document.getElementById(`completed_${id}`)
  if (element) {
    element.disabled = false
  }
}

async function updateStatus(id, newValue) {
  const row = document.querySelector(`#task_${id}`)
  const checkBox = document.getElementById(`completed_${id}`)
  const errorContainer = document.getElementById("task-status-error")
  const errorMessage = "Network error. Please try again."

  const url = `/tasks/${id}/update_status`
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json"
  }
  const params = {
    completed: newValue
  }

  disableCheckBox(id)

  await new Promise((resolve) => setTimeout(resolve, 2000))

  try {
    const response = await fetch(url, {
      method: "PATCH",
      headers: headers,
      body: JSON.stringify(params)
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const task = await response.json()
    const completed = Boolean(task.completed)

    if (checkBox) {
      checkBox.checked = completed
    }
    if (row) {
      row.querySelector(".completed-by").textContent = task.completed_by || ""
      row.querySelector(".completed-at").textContent = task.completed_at || ""
    }
    if (errorContainer) {
      errorContainer.textContent = ""
      errorContainer.classList.add("d-none")
    }
    enableCheckBox(id)
  } catch (error) {
    if (checkBox) {
      checkBox.checked = !newValue
    }
    enableCheckBox(id)
    if (errorContainer) {
      errorContainer.textContent = errorMessage
      errorContainer.classList.remove("d-none")
    }
  }
}

// Listeners
document.addEventListener("change", (event) => {
  if (event.target.classList.contains("completed-check-box")) {
    const checkBox = event.target
    const id = checkBox.dataset.taskId || checkBox.id.match(/\d+/)[0]

    updateStatus(id, checkBox.checked)
  }
})
