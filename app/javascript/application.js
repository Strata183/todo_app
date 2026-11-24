// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
// import "@hotwired/turbo-rails"
import "bootstrap"
import "controllers"

document.addEventListener("click", async (event) => {
  const projectModalLink = event.target.closest(".project-modal-link")
  if (projectModalLink) {
    event.preventDefault()
    const modalElement = document.querySelector("#projectModal")
    const response = await fetch(projectModalLink.href, {
      headers: { "X-Requested-With": "XMLHttpRequest" }
    })
    modalElement.querySelector(".modal-content").innerHTML = await response.text()
    bootstrap.Modal.getOrCreateInstance(modalElement).show()
    return
  }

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


function disableForm(form) {
  form.querySelectorAll("input, select, textarea, button").forEach((control) => {
    control.disabled = true
  })
}

function enableForm(form) {
  form.querySelectorAll("input, select, textarea, button").forEach((control) => {
    control.disabled = false
  })
}

document.addEventListener("submit", async (event) => {
  const form = event.target.closest("#taskModal form, #projectModal form")
  if (!form) return

  event.preventDefault()
  const modalElement = form.closest(".modal")
  const isProjectForm = modalElement.id === "projectModal"
  const taskForm = !isProjectForm

  disableForm(form)

  try {
    if (taskForm) await new Promise((resolve) => setTimeout(resolve, 2000))

    const response = await fetch(form.action, {
      method: "POST",
      headers: { "X-Requested-With": "XMLHttpRequest" },
      body: new FormData(form)
    })
    const responseHtml = await response.text()

    if (response.status === 422) {
      modalElement.querySelector(".modal-content").innerHTML = responseHtml
      return
    }
    if (!response.ok) throw new Error("Request failed")

    enableForm(form)

    const template = document.createElement("template")
    template.innerHTML = responseHtml.trim()
    const responseElement = template.content.firstElementChild

    if (isProjectForm) {
      const projectId = responseElement.dataset.projectId
      const existingCard = document.querySelector(`#project_${projectId}`)
      if (existingCard) {
        existingCard.replaceWith(responseElement)
      } else if (document.querySelector("#projects")) {
        document.querySelector("#projects").append(responseElement)
      }

      const projectHeading = document.querySelector("#project-heading")
      if (projectHeading) {
        projectHeading.textContent = responseElement.dataset.projectName
        document.querySelector("#project-description").textContent = responseElement.dataset.projectDescription || "No project description yet."
      }
    } else {
      const taskId = responseElement.dataset.taskId
      const existingRow = document.querySelector(`#task_${taskId}`)
      if (existingRow) {
        existingRow.replaceWith(responseElement)
      } else {
        document.querySelector("#tasks").append(responseElement)
      }
    }

    bootstrap.Modal.getInstance(modalElement).hide()
  } catch (error) {
    enableForm(form)
    if (taskForm) {
      let errorContainer = form.querySelector(".network-error")
      if (!errorContainer) {
        errorContainer = document.createElement("div")
        errorContainer.className = "alert alert-danger network-error"
        form.prepend(errorContainer)
      }
      errorContainer.textContent = "Network error. Please try again."
    }
  }
})
