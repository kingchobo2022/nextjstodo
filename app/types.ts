export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export type Priority = "high" | "medium" | "low";

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: string; // ID of the category
  dueDate?: string; // YYYY-MM-DD
  subtasks: SubTask[];
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Tailwind color name (e.g., 'blue', 'purple', 'emerald')
  icon?: string; // Lucide icon name representation
}
