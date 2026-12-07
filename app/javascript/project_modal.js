// Project Modal

// - Functions
async function openProjectModal(url) {
  const modalElement = document.querySelector("#projectModal")
  const response = await fetch(url, {
    headers: { "X-Requested-With": "XMLHttpRequest" }
  })

  modalElement.querySelector(".modal-content").innerHTML = await response.text()
  bootstrap.Modal.getOrCreateInstance(modalElement).show()
}

function disableProjectForm(form) {
  form.querySelectorAll('input:not([type="hidden"]), select, textarea, button').forEach((control) => {
    control.disabled = true
  })
}

function enableProjectForm(form) {
  form.querySelectorAll('input:not([type="hidden"]), select, textarea, button').forEach((control) => {
    control.disabled = false
  })
}

async function submitProjectForm(form) {
  const modalElement = form.closest(".modal")
  const formData = new FormData(form)

  disableProjectForm(form)

  try {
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

    enableProjectForm(form)

    const template = document.createElement("template")
    template.innerHTML = responseHtml.trim()
    const card = template.content.firstElementChild

    const projectId = card.dataset.projectId
    const existingCard = document.querySelector(`#project_${projectId}`)
    if (existingCard) {
      existingCard.replaceWith(card)
    } else if (document.querySelector("#projects")) {
      document.querySelector("#projects").append(card)
    }

    const projectHeading = document.querySelector("#project-heading")
    if (projectHeading) {
      projectHeading.textContent = card.dataset.projectName
      document.querySelector("#project-description").textContent = card.dataset.projectDescription || "No project description yet."
    }

    bootstrap.Modal.getOrCreateInstance(modalElement).hide()
  } catch (error) {
    enableProjectForm(form)
  }
}

// - Listeners
document.addEventListener("click", (event) => {
  const modalLink = event.target.closest(".project-modal-link")
  if (modalLink) {
    event.preventDefault()
    openProjectModal(modalLink.href)
  }
})

document.addEventListener("submit", (event) => {
  const form = event.target.closest("#projectModal form")
  if (form) {
    event.preventDefault()
    submitProjectForm(form)
  }
})
