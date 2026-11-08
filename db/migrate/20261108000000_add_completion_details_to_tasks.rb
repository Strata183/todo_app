class AddCompletionDetailsToTasks < ActiveRecord::Migration[8.1]
  def change
    add_column :tasks, :completed_by, :string
    add_column :tasks, :completed_at, :datetime
  end
end
