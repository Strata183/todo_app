class ProjectsController < ApplicationController
  before_action :set_project, only: %i[show edit update destroy]

  def index
    @projects = current_user.projects.includes(:tasks).order(:created_at)
  end

  def show
    redirect_to project_tasks_path(@project)
  end

  def new
    @project = current_user.projects.build
    render partial: "modal_form", locals: { project: @project }, layout: false if request.xhr?
  end

  def edit
    render partial: "modal_form", locals: { project: @project }, layout: false if request.xhr?
  end

  def create
    @project = current_user.projects.build(project_params)
    if @project.save
      if request.xhr?
        render partial: "project_card", locals: { project: @project }, status: :created, layout: false
      else
        redirect_to project_tasks_path(@project), notice: "Project was successfully created."
      end
    else
      if request.xhr?
        render partial: "modal_form", locals: { project: @project }, status: :unprocessable_content, layout: false
      else
        render :new, status: :unprocessable_content
      end
    end
  end

  def update
    if @project.update(project_params)
      if request.xhr?
        render partial: "project_card", locals: { project: @project }, layout: false
      else
        redirect_to project_tasks_path(@project), notice: "Project was successfully updated."
      end
    else
      if request.xhr?
        render partial: "modal_form", locals: { project: @project }, status: :unprocessable_content, layout: false
      else
        render :edit, status: :unprocessable_content
      end
    end
  end

  def destroy
    @project.destroy!
    redirect_to projects_path, notice: "Project was successfully deleted.", status: :see_other
  end

  private

  def set_project
    @project = current_user.projects.find(params.expect(:id))
  end

  def project_params
    params.expect(project: [:name, :description])
  end
end
