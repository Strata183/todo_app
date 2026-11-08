Rails.application.routes.draw do
  devise_for :users

  resources :projects do
    resources :tasks, only: %i[index new create]
  end
  resources :tasks, except: %i[index new create] do
    patch :update_status, on: :member
  end

  get "up" => "rails/health#show", as: :rails_health_check
  root to: "projects#index"
end
