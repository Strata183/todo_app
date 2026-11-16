// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
// import "@hotwired/turbo-rails"
import "bootstrap"
import "controllers"

document.addEventListener("click", async (event) => {
  const modalLink = event.target.closest(".task-modal-link")
  if (modalLink) {
    event.preventDefault()
    const modalElement = document.querySelector("#taskModal")

    const response = await fetch(modalLink.href, {
      headers: { "X-Requested-With": "XMLHttpRequest" }
    })
    modalElement.querySelector(".modal-content").innerHTML = await response.text()
    bootstrap.Modal.getOrCreateInstance(modalElement).show()
    return
  }

  const button = event.target.closest(".complete-button, .incomplete-button")
  if (!button) return

  const taskId = button.dataset.taskId
  const completed = button.classList.contains("complete-button")
  button.disabled = true

  try {
    const response = await fetch(`/tasks/${taskId}/update_status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ completed })
    })
    if (!response.ok) throw new Error("Could not update task status")

    const task = await response.json()
    const row = document.querySelector(`#task_${taskId}`)
    row.querySelector(".status").textContent = task.completed
    row.querySelector(".completed-by").textContent = task.completed_by || ""
    row.querySelector(".completed-at").textContent = task.completed_at || ""

    const actions = row.querySelector(".status-actions")
    actions.querySelector(".complete-button, .incomplete-button").remove()
    const nextButton = document.createElement("button")
    nextButton.type = "button"
    nextButton.className = `btn btn-sm ${task.completed ? "btn-outline-secondary incomplete-button" : "btn-success complete-button"}`
    nextButton.dataset.taskId = taskId
    nextButton.textContent = task.completed ? "Incomplete" : "Complete"
    actions.prepend(nextButton)
  } catch (error) {
    button.disabled = false
    window.alert(error.message)
  }
})

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("#taskModal form")
  if (!form) return

  event.preventDefault()

  const response = await fetch(form.action, {
    method: "POST",
    headers: { "X-Requested-With": "XMLHttpRequest" },
    body: new FormData(form)
  })
  const responseHtml = await response.text()

  if (response.status === 422) {
    document.querySelector("#taskModal .modal-content").innerHTML = responseHtml
    return
  }

  const template = document.createElement("template")
  template.innerHTML = responseHtml.trim()
  const taskRow = template.content.firstElementChild
  const existingRow = document.querySelector(`#task_${taskRow.dataset.taskId}`)

  if (existingRow) {
    existingRow.replaceWith(taskRow)
  } else {
    document.querySelector("#tasks").append(taskRow)
  }

  bootstrap.Modal.getInstance(document.querySelector("#taskModal")).hide()
})
