class TasksController < ApplicationController
  before_action :set_task, only: %i[show edit update destroy update_status]
  skip_forgery_protection only: [:update_status]

  def index
    @project = current_user.projects.find(params.expect(:project_id))
    @tasks = @project.tasks.order(:created_at)
  end

  def show; end

  def new
    @project = current_user.projects.find(params.expect(:project_id))
    @task = @project.tasks.build
    render partial: "modal_form", locals: { task: @task, project: @project }, layout: false if request.xhr?
  end

  def edit
    render partial: "modal_form", locals: { task: @task, project: @task.project }, layout: false if request.xhr?
  end

  def create
    @project = current_user.projects.find(params.expect(:project_id))
    @task = @project.tasks.build(task_params)
    if @task.save
      if request.xhr?
        drop_direction = @project.tasks.count == 1 ? "dropstart" : "dropup"
        render partial: "task_row", locals: { task: @task, drop_direction: drop_direction }, status: :created, layout: false
      else
        redirect_to project_tasks_path(@project), notice: "Task was successfully created."
      end
    else
      if request.xhr?
        render partial: "modal_form", locals: { task: @task, project: @project }, status: :unprocessable_content, layout: false
      else
        render :new, status: :unprocessable_content
      end
    end
  end

  def update
    if @task.update(task_params)
      if request.xhr?
        tasks = @task.project.tasks.order(:created_at)
        drop_direction = if tasks.one?
          "dropstart"
        elsif tasks.last == @task
          "dropup"
        else
          ""
        end
        render partial: "task_row", locals: { task: @task, drop_direction: drop_direction }, layout: false
      else
        redirect_to project_tasks_path(@task.project), notice: "Task was successfully updated."
      end
    else
      if request.xhr?
        render partial: "modal_form", locals: { task: @task, project: @task.project }, status: :unprocessable_content, layout: false
      else
        render :edit, status: :unprocessable_content
      end
    end
  end

  def destroy
    project = @task.project
    @task.destroy!
    redirect_to project_tasks_path(project), notice: "Task was successfully deleted.", status: :see_other
  end

  def update_status
    completed = ActiveModel::Type::Boolean.new.cast(params[:completed])
    attributes = {
      completed: completed,
      completed_by: completed ? current_user.email : nil,
      completed_at: completed ? Time.current : nil
    }

    if @task.update(attributes)
      render json: {
        completed: @task.completed?,
        completed_by: @task.completed_by,
        completed_at: @task.completed_at&.strftime("%Y-%m-%d %H:%M")
      }
    else
      render json: { errors: @task.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def set_task
    @task = Task.joins(:project).where(projects: { user_id: current_user.id }).find(params.expect(:id))
  end

  def task_params
    params.expect(task: [:title, :completed])
  end
end
