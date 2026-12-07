// Task Modal

// - Functions
async function openTaskModal(url) {
  const modalElement = document.querySelector("#taskModal")
  const response = await fetch(url, {
    headers: { "X-Requested-With": "XMLHttpRequest" }
  })

  modalElement.querySelector(".modal-content").innerHTML = await response.text()
  bootstrap.Modal.getOrCreateInstance(modalElement).show()
}

function disableTaskForm(form) {
  form.querySelectorAll('input:not([type="hidden"]), select, textarea, button').forEach((control) => {
    control.disabled = true
  })
}

function enableTaskForm(form) {
  form.querySelectorAll('input:not([type="hidden"]), select, textarea, button').forEach((control) => {
    control.disabled = false
  })
}

function showTaskFormError(form, message) {
  let errorContainer = form.querySelector(".network-error")
  if (!errorContainer) {
    errorContainer = document.createElement("div")
    errorContainer.className = "alert alert-danger network-error"
    form.prepend(errorContainer)
  }
  errorContainer.textContent = message
}

async function submitTaskForm(form) {
  const modalElement = form.closest(".modal")
  const formData = new FormData(form)

  disableTaskForm(form)

  try {
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const response = await fetch(form.action, {
      method: "POST",
      headers: { "X-Requested-With": "XMLHttpRequest" },
      body: formData
    })
    const responseHtml = await response.text()

    if (response.status === 422) {
      modalElement.querySelector(".modal-content").innerHTML = responseHtml
      return
    }
    if (!response.ok) {
      throw new Error("Request failed")
    }

    enableTaskForm(form)

    const template = document.createElement("template")
    template.innerHTML = responseHtml.trim()
    const row = template.content.firstElementChild

    const taskId = row.dataset.taskId
    const existingRow = document.querySelector(`#task_${taskId}`)
    if (existingRow) {
      existingRow.replaceWith(row)
    } else {
      document.querySelector("#tasks").append(row)
    }

    bootstrap.Modal.getOrCreateInstance(modalElement).hide()
  } catch (error) {
    enableTaskForm(form)
    showTaskFormError(form, "Network error. Please try again.")
  }
}

// - Listeners
document.addEventListener("click", (event) => {
  const modalLink = event.target.closest(".task-modal-link")
  if (modalLink) {
    event.preventDefault()
    openTaskModal(modalLink.href)
  }
})

document.addEventListener("submit", (event) => {
  const form = event.target.closest("#taskModal form")
  if (form) {
    event.preventDefault()
    submitTaskForm(form)
  }
})
