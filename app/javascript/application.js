// Configure your import map in config/importmap.rb. Read more: https://github.com/rails/importmap-rails
import "@hotwired/turbo-rails"
import "controllers"

document.addEventListener("click", async (event) => {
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
