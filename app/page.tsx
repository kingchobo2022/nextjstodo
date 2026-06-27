"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CheckCircle2,
  Trash2,
  Edit3,
  Plus,
  Calendar,
  Clock,
  ChevronRight,
  ChevronDown,
  Sun,
  Moon,
  TrendingUp,
  Download,
  Upload,
  X,
  PlusCircle,
  Briefcase,
  User,
  ShoppingBag,
  Heart,
  Folder,
  Info,
  Search,
  SlidersHorizontal,
  Check
} from "lucide-react";
import { Task, Category, Priority, SubTask } from "./types";

const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-work", name: "Work", color: "indigo", icon: "Briefcase" },
  { id: "cat-personal", name: "Personal", color: "emerald", icon: "User" },
  { id: "cat-shopping", name: "Shopping", color: "amber", icon: "ShoppingBag" },
  { id: "cat-health", name: "Health & Fitness", color: "rose", icon: "Heart" },
  { id: "cat-others", name: "Others", color: "zinc", icon: "Folder" }
];

// Helper to get today's date in YYYY-MM-DD
const getTodayString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getTomorrowString = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
  const dd = String(tomorrow.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const DEFAULT_TASKS: Task[] = [
  {
    id: "task-1",
    title: "Welcome to ZenTodo! 🌟",
    description: "This is a premium task manager that keeps your life in flow. Everything is saved in your browser's local storage.",
    completed: false,
    priority: "high",
    category: "cat-personal",
    dueDate: getTodayString(),
    subtasks: [
      { id: "sub-1-1", title: "Explore the dashboard statistics", completed: true },
      { id: "sub-1-2", title: "Try toggling Dark Mode", completed: false },
      { id: "sub-1-3", title: "Create a custom category", completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString()
  },
  {
    id: "task-2",
    title: "Review project proposal",
    description: "Read the feedback from stakeholders and update the slide deck accordingly.",
    completed: false,
    priority: "medium",
    category: "cat-work",
    dueDate: getTomorrowString(),
    subtasks: [
      { id: "sub-2-1", title: "Verify budget spreadsheet", completed: false },
      { id: "sub-2-2", title: "Email slides to team", completed: false }
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString()
  },
  {
    id: "task-3",
    title: "Weekly grocery shopping 🛒",
    description: "Get healthy greens and ingredients for dinner prep.",
    completed: true,
    priority: "low",
    category: "cat-shopping",
    dueDate: getTodayString(),
    subtasks: [],
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

export default function Page() {
  const [isMounted, setIsMounted] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // Notifications
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  // Filters & State
  const [activeFilter, setActiveFilter] = useState<"all" | "today" | "upcoming" | "overdue" | "completed">("all");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"dueDate" | "priority" | "createdAt" | "title">("dueDate");

  // Add Task Form State
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<Priority>("medium");
  const [newCategory, setNewCategory] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [newSubtasks, setNewSubtasks] = useState<{ title: string }[]>([]);
  const [newSubtaskText, setNewSubtaskText] = useState("");

  // Edit Drawer State
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<Priority>("medium");
  const [editCategory, setEditCategory] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editSubtasks, setEditSubtasks] = useState<SubTask[]>([]);
  const [editSubtaskText, setEditSubtaskText] = useState("");

  // Expanded Tasks (for subtask quick view in list)
  const [expandedTaskIds, setExpandedTaskIds] = useState<Record<string, boolean>>({});

  // Add Category Inline Form State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("indigo");
  const [newCatIcon, setNewCatIcon] = useState("Folder");

  // Initialize and load from localStorage
  useEffect(() => {
    setIsMounted(true);
    
    // Load Theme
    const storedTheme = localStorage.getItem("zentodo_theme");
    if (storedTheme === "dark" || (!storedTheme && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    } else {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    }

    // Load Categories
    const storedCats = localStorage.getItem("zentodo_categories");
    if (storedCats) {
      try {
        setCategories(JSON.parse(storedCats));
      } catch (e) {
        setCategories(DEFAULT_CATEGORIES);
      }
    } else {
      setCategories(DEFAULT_CATEGORIES);
    }

    // Load Tasks
    const storedTasks = localStorage.getItem("zentodo_tasks");
    if (storedTasks) {
      try {
        setTasks(JSON.parse(storedTasks));
      } catch (e) {
        setTasks(DEFAULT_TASKS);
      }
    } else {
      setTasks(DEFAULT_TASKS);
    }
  }, []);

  // Save changes to LocalStorage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("zentodo_tasks", JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem("zentodo_categories", JSON.stringify(categories));
    }
  }, [categories, isMounted]);

  // Set default category when categories load
  useEffect(() => {
    if (categories.length > 0 && !newCategory) {
      setNewCategory(categories[0].id);
    }
  }, [categories, newCategory]);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Toggle Dark Mode
  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("zentodo_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      showToast("Dark mode activated 🌙", "info");
    } else {
      document.documentElement.classList.remove("dark");
      showToast("Light mode activated ☀️", "info");
    }
  };

  // Import / Export JSON data
  const exportData = () => {
    const dataStr = JSON.stringify({ tasks, categories }, null, 2);
    const dataUri = "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `zentodo-backup-${new Date().toISOString().slice(0, 10)}.json`;
    
    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
    showToast("Data exported successfully! 📤", "success");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed.tasks)) {
            setTasks(parsed.tasks);
          }
          if (Array.isArray(parsed.categories)) {
            setCategories(parsed.categories);
          }
          showToast("Data imported successfully! 📥", "success");
        } catch (error) {
          showToast("Invalid JSON file ❌", "error");
        }
      };
    }
  };

  // Category Icon Renderer
  const renderCategoryIcon = (iconName: string, className = "w-4 h-4") => {
    switch (iconName) {
      case "Briefcase": return <Briefcase className={className} />;
      case "User": return <User className={className} />;
      case "ShoppingBag": return <ShoppingBag className={className} />;
      case "Heart": return <Heart className={className} />;
      default: return <Folder className={className} />;
    }
  };

  // Task Actions
  const handleToggleComplete = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const updated = !t.completed;
          showToast(updated ? "Task marked completed! 🎉" : "Task activated", "success");
          return { ...t, completed: updated };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    if (confirm("Are you sure you want to delete this task?")) {
      setTasks(prev => prev.filter(t => t.id !== id));
      if (editingTask?.id === id) {
        setEditingTask(null);
      }
      showToast("Task deleted successfully", "info");
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const taskSubtasks: SubTask[] = newSubtasks.map((st, index) => ({
      id: `sub-${Date.now()}-${index}`,
      title: st.title,
      completed: false
    }));

    const newTaskItem: Task = {
      id: `task-${Date.now()}`,
      title: newTitle.trim(),
      description: newDescription.trim(),
      completed: false,
      priority: newPriority,
      category: newCategory || (categories[0]?.id || "cat-others"),
      dueDate: newDueDate || undefined,
      subtasks: taskSubtasks,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [newTaskItem, ...prev]);
    showToast("New task created! 🚀", "success");

    // Reset fields
    setNewTitle("");
    setNewDescription("");
    setNewPriority("medium");
    setNewDueDate("");
    setNewSubtasks([]);
    setIsAddingTask(false);
  };

  // Subtask Helpers for Adding
  const addSubtaskToNew = () => {
    if (!newSubtaskText.trim()) return;
    setNewSubtasks(prev => [...prev, { title: newSubtaskText.trim() }]);
    setNewSubtaskText("");
  };

  const removeSubtaskFromNew = (index: number) => {
    setNewSubtasks(prev => prev.filter((_, idx) => idx !== index));
  };

  // Category Add
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    
    const exists = categories.find(c => c.name.toLowerCase() === newCatName.trim().toLowerCase());
    if (exists) {
      showToast("Category name already exists!", "error");
      return;
    }

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      color: newCatColor,
      icon: newCatIcon
    };

    setCategories(prev => [...prev, newCat]);
    setNewCategory(newCat.id); // select newly created category
    setNewCatName("");
    setIsAddingCategory(false);
    showToast("Category created! 📁", "success");
  };

  // Category Delete
  const handleDeleteCategory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (categories.length <= 1) {
      showToast("You must keep at least one category", "error");
      return;
    }
    if (confirm("Deleting this category will set affected tasks to the default category. Continue?")) {
      const remainingCats = categories.filter(c => c.id !== id);
      const defaultCat = remainingCats[0].id;
      setCategories(remainingCats);
      setTasks(prev =>
        prev.map(t => (t.category === id ? { ...t, category: defaultCat } : t))
      );
      if (selectedCategoryFilter === id) {
        setSelectedCategoryFilter("all");
      }
      showToast("Category deleted", "info");
    }
  };

  // Edit Task Drawer Actions
  const openEditDrawer = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setEditCategory(task.category);
    setEditDueDate(task.dueDate || "");
    setEditSubtasks(task.subtasks || []);
    setEditSubtaskText("");
  };

  const handleSaveEdit = () => {
    if (!editingTask || !editTitle.trim()) return;

    setTasks(prev =>
      prev.map(t => {
        if (t.id === editingTask.id) {
          return {
            ...t,
            title: editTitle.trim(),
            description: editDescription.trim(),
            priority: editPriority,
            category: editCategory,
            dueDate: editDueDate || undefined,
            subtasks: editSubtasks
          };
        }
        return t;
      })
    );

    setEditingTask(null);
    showToast("Task updated successfully", "success");
  };

  // Inline subtask togglers
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const updatedSubtasks = t.subtasks.map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          
          // If all subtasks are finished, offer visual delight
          const wasAllCompletedBefore = t.subtasks.length > 0 && t.subtasks.every(st => st.completed);
          const isAllCompletedNow = updatedSubtasks.every(st => st.completed);
          if (isAllCompletedNow && !wasAllCompletedBefore) {
            showToast("All subtasks completed! 🌟", "success");
          }

          return { ...t, subtasks: updatedSubtasks };
        }
        return t;
      })
    );

    // Sync drawer if editing same task
    if (editingTask && editingTask.id === taskId) {
      setEditSubtasks(prev =>
        prev.map(st => (st.id === subtaskId ? { ...st, completed: !st.completed } : st))
      );
    }
  };

  // Add/Remove Subtasks in Drawer
  const addSubtaskToEdit = () => {
    if (!editSubtaskText.trim()) return;
    const newSt: SubTask = {
      id: `sub-${Date.now()}-${Math.random()}`,
      title: editSubtaskText.trim(),
      completed: false
    };
    setEditSubtasks(prev => [...prev, newSt]);
    setEditSubtaskText("");
  };

  const removeSubtaskFromEdit = (subtaskId: string) => {
    setEditSubtasks(prev => prev.filter(st => st.id !== subtaskId));
  };

  // Toggle Subtask list expansion
  const toggleTaskExpanded = (id: string) => {
    setExpandedTaskIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Color Mapping Helper
  const getCategoryColorClasses = (colorName: string) => {
    switch (colorName) {
      case "indigo":
        return {
          bg: "bg-indigo-50 dark:bg-indigo-950/30",
          text: "text-indigo-600 dark:text-indigo-400",
          border: "border-indigo-200 dark:border-indigo-900/50",
          dot: "bg-indigo-500",
          hover: "hover:bg-indigo-100 dark:hover:bg-indigo-900/40"
        };
      case "emerald":
        return {
          bg: "bg-emerald-50 dark:bg-emerald-950/30",
          text: "text-emerald-600 dark:text-emerald-400",
          border: "border-emerald-200 dark:border-emerald-900/50",
          dot: "bg-emerald-500",
          hover: "hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
        };
      case "amber":
        return {
          bg: "bg-amber-50 dark:bg-amber-950/30",
          text: "text-amber-600 dark:text-amber-400",
          border: "border-amber-200 dark:border-amber-900/50",
          dot: "bg-amber-500",
          hover: "hover:bg-amber-100 dark:hover:bg-amber-900/40"
        };
      case "rose":
        return {
          bg: "bg-rose-50 dark:bg-rose-950/30",
          text: "text-rose-600 dark:text-rose-400",
          border: "border-rose-200 dark:border-rose-900/50",
          dot: "bg-rose-500",
          hover: "hover:bg-rose-100 dark:hover:bg-rose-900/40"
        };
      default: // zinc
        return {
          bg: "bg-zinc-50 dark:bg-zinc-800/30",
          text: "text-zinc-600 dark:text-zinc-400",
          border: "border-zinc-200 dark:border-zinc-800/50",
          dot: "bg-zinc-400",
          hover: "hover:bg-zinc-100 dark:hover:bg-zinc-800/40"
        };
    }
  };

  // Filtering & Sorting Logic
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => {
        // Text Search
        const matchesSearch =
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Status Filter
        let matchesStatus = true;
        const todayStr = getTodayString();
        if (activeFilter === "today") {
          matchesStatus = task.dueDate === todayStr && !task.completed;
        } else if (activeFilter === "upcoming") {
          matchesStatus = !!task.dueDate && task.dueDate > todayStr && !task.completed;
        } else if (activeFilter === "overdue") {
          matchesStatus = !!task.dueDate && task.dueDate < todayStr && !task.completed;
        } else if (activeFilter === "completed") {
          matchesStatus = task.completed;
        } else { // "all"
          matchesStatus = true;
        }

        // Category Filter
        const matchesCategory = selectedCategoryFilter === "all" || task.category === selectedCategoryFilter;

        // Priority Filter
        const matchesPriority = selectedPriorityFilter === "all" || task.priority === selectedPriorityFilter;

        return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
      })
      .sort((a, b) => {
        // Sorting Logic
        if (sortBy === "dueDate") {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        }
        if (sortBy === "priority") {
          const priorityWeights = { high: 3, medium: 2, low: 1 };
          return priorityWeights[b.priority] - priorityWeights[a.priority];
        }
        if (sortBy === "title") {
          return a.title.localeCompare(b.title);
        }
        // default: createdAt desc
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [tasks, searchQuery, activeFilter, selectedCategoryFilter, selectedPriorityFilter, sortBy]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const todayStr = getTodayString();
    const overdue = tasks.filter(t => !t.completed && t.dueDate && t.dueDate < todayStr).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Subtask statistics
    let totalSubtasks = 0;
    let completedSubtasks = 0;
    tasks.forEach(t => {
      totalSubtasks += t.subtasks.length;
      completedSubtasks += t.subtasks.filter(st => st.completed).length;
    });

    return { total, completed, pending, overdue, completionRate, totalSubtasks, completedSubtasks };
  }, [tasks]);

  // If not mounted, show a loading dashboard placeholder to prevent hydration issues
  if (!isMounted) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-zinc-600 dark:text-zinc-400 font-medium">ZenTodo Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row flex-1 min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-300">
      
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border border-zinc-200/50 bg-white/90 dark:bg-zinc-900/90 dark:border-zinc-800/50 backdrop-blur-md animate-slide-in">
          <div className={`w-2.5 h-2.5 rounded-full ${toast.type === "success" ? "bg-emerald-500" : toast.type === "error" ? "bg-rose-500" : "bg-indigo-500"}`} />
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      )}

      {/* SIDEBAR */}
      <aside className="w-full md:w-80 border-r border-zinc-200/60 dark:border-zinc-900 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md p-6 flex flex-col gap-6 md:sticky md:top-0 md:h-screen overflow-y-auto">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Check className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-500 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              ZenTodo
            </span>
          </div>
          
          <div className="flex items-center gap-1">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
              title="Toggle Theme"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            
            {/* Export */}
            <button
              onClick={exportData}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/80 transition-colors"
              title="Export JSON Data"
            >
              <Download className="w-4 h-4" />
            </button>
            
            {/* Import Wrapper */}
            <label
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
              title="Import JSON Data"
            >
              <Upload className="w-4 h-4" />
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        {/* ANALYTICS RING WIDGET */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/30 flex items-center gap-4">
          {/* Circular Progress SVG */}
          <div className="relative w-16 h-16 flex-shrink-0">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-zinc-200 dark:text-zinc-800"
                strokeWidth="3"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-indigo-500 transition-all duration-500 ease-out"
                strokeDasharray={`${stats.completionRate}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold">{stats.completionRate}%</span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-semibold mb-0.5">
              <TrendingUp className="w-3 h-3" />
              <span>Daily Completion</span>
            </div>
            <p className="text-lg font-bold truncate">{stats.completed} / {stats.total} Tasks</p>
            <div className="text-xxs text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
              <span>{stats.overdue} overdue</span>
              <span>•</span>
              <span>{stats.completedSubtasks}/{stats.totalSubtasks} subtasks</span>
            </div>
          </div>
        </div>

        {/* STATUS FILTERS */}
        <div className="flex flex-col gap-1">
          <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider px-2 mb-2">
            Status
          </h3>
          {[
            { id: "all", name: "All Tasks", count: stats.total },
            { id: "today", name: "Today", count: tasks.filter(t => t.dueDate === getTodayString() && !t.completed).length, color: "text-amber-500" },
            { id: "upcoming", name: "Upcoming", count: tasks.filter(t => !!t.dueDate && t.dueDate > getTodayString() && !t.completed).length, color: "text-indigo-500" },
            { id: "overdue", name: "Overdue", count: stats.overdue, color: "text-rose-500 font-semibold" },
            { id: "completed", name: "Completed", count: stats.completed, color: "text-emerald-500" }
          ].map(filter => (
            <button
              key={filter.id}
              onClick={() => setActiveFilter(filter.id as any)}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
                activeFilter === filter.id
                  ? "bg-indigo-500 text-white font-medium shadow-md shadow-indigo-500/10"
                  : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
              }`}
            >
              <span>{filter.name}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                activeFilter === filter.id ? "bg-white/20 text-white" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              }`}>
                {filter.count}
              </span>
            </button>
          ))}
        </div>

        {/* CATEGORIES SECTION */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-2 mb-2">
            <h3 className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Categories
            </h3>
            <button
              onClick={() => setIsAddingCategory(!isAddingCategory)}
              className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              title="Add Category"
            >
              <PlusCircle className="w-4 h-4" />
            </button>
          </div>

          {/* Add Category Form */}
          {isAddingCategory && (
            <form onSubmit={handleAddCategory} className="mb-3 p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/30 flex flex-col gap-2">
              <input
                type="text"
                placeholder="Category Name"
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                className="w-full text-xs px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
                autoFocus
              />
              <div className="flex justify-between items-center gap-1.5">
                <span className="text-xxs text-zinc-500">Color:</span>
                <div className="flex gap-1">
                  {["indigo", "emerald", "amber", "rose", "zinc"].map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCatColor(color)}
                      className={`w-4 h-4 rounded-full border ${
                        newCatColor === color ? "border-black dark:border-white ring-1 ring-indigo-500" : "border-transparent"
                      } ${
                        color === "indigo" ? "bg-indigo-500" :
                        color === "emerald" ? "bg-emerald-500" :
                        color === "amber" ? "bg-amber-500" :
                        color === "rose" ? "bg-rose-500" : "bg-zinc-400"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-between items-center gap-1.5">
                <span className="text-xxs text-zinc-500">Icon:</span>
                <div className="flex gap-1">
                  {["Briefcase", "User", "ShoppingBag", "Heart", "Folder"].map(iconName => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setNewCatIcon(iconName)}
                      className={`p-1 rounded ${
                        newCatIcon === iconName ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-400" : "text-zinc-400"
                      }`}
                      title={iconName}
                    >
                      {renderCategoryIcon(iconName, "w-3 h-3")}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-1.5 mt-1 text-xxs">
                <button
                  type="button"
                  onClick={() => setIsAddingCategory(false)}
                  className="px-2.5 py-1 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded bg-indigo-500 text-white"
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {/* Category Filter List */}
          <button
            onClick={() => setSelectedCategoryFilter("all")}
            className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
              selectedCategoryFilter === "all"
                ? "bg-zinc-100 dark:bg-zinc-800 font-semibold border-l-4 border-indigo-500 pl-2"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
            }`}
          >
            <div className="flex items-center gap-2">
              <Folder className="w-4 h-4 text-indigo-500" />
              <span>All Categories</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800">
              {tasks.length}
            </span>
          </button>

          {categories.map(cat => {
            const colorMeta = getCategoryColorClasses(cat.color);
            const taskCount = tasks.filter(t => t.category === cat.id).length;
            return (
              <div
                key={cat.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedCategoryFilter(cat.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedCategoryFilter(cat.id);
                  }
                }}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm group transition-all duration-200 cursor-pointer ${
                  selectedCategoryFilter === cat.id
                    ? `${colorMeta.bg} ${colorMeta.text} font-semibold border-l-4 border-current pl-2`
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`${colorMeta.text}`}>
                    {renderCategoryIcon(cat.icon || "Folder", "w-4 h-4")}
                  </span>
                  <span className="truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 group-hover:inline-block">
                    {taskCount}
                  </span>
                  
                  {/* Delete category button */}
                  {categories.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleDeleteCategory(cat.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-rose-500 rounded transition-opacity"
                      title="Delete Category"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <main className="flex-1 p-6 md:p-10 flex flex-col gap-6 max-w-5xl mx-auto w-full">
        {/* HEADER BAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Task Dashboard
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {new Date().toLocaleDateString("ko-KR", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
              })}
            </p>
          </div>

          {/* Quick Stats Summary */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="px-3 py-1.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
              <span className="text-indigo-600 dark:text-indigo-400 mr-1.5">Active:</span>
              <span className="text-zinc-700 dark:text-zinc-300">{stats.pending}</span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <span className="text-emerald-600 dark:text-emerald-400 mr-1.5">Completed:</span>
              <span className="text-zinc-700 dark:text-zinc-300">{stats.completed}</span>
            </div>
            {stats.overdue > 0 && (
              <div className="px-3 py-1.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 animate-pulse">
                <span className="text-rose-600 dark:text-rose-400 mr-1.5">Overdue:</span>
                <span className="text-zinc-700 dark:text-zinc-300">{stats.overdue}</span>
              </div>
            )}
          </div>
        </div>

        {/* SEARCH, SORT AND FILTER BAR */}
        <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          
          {/* Search Box */}
          <div className="relative w-full md:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search tasks by title or description..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex w-full md:w-auto items-center gap-3 justify-end">
            
            {/* Priority Filter */}
            <div className="flex items-center gap-1.5 text-sm w-full md:w-auto">
              <SlidersHorizontal className="w-4 h-4 text-zinc-400 flex-shrink-0" />
              <select
                value={selectedPriorityFilter}
                onChange={e => setSelectedPriorityFilter(e.target.value)}
                className="px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-zinc-600 dark:text-zinc-400 font-medium"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-1.5 text-sm w-full md:w-auto">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="px-3 py-2 text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-zinc-600 dark:text-zinc-400 font-medium"
              >
                <option value="dueDate">Sort by Due Date</option>
                <option value="priority">Sort by Priority</option>
                <option value="createdAt">Sort by Created Date</option>
                <option value="title">Sort by Name</option>
              </select>
            </div>
          </div>
        </div>

        {/* ADD TASK COLLAPSIBLE CARD */}
        <div className="rounded-2xl border border-zinc-200/60 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 shadow-sm overflow-hidden transition-all duration-300">
          {!isAddingTask ? (
            <button
              onClick={() => setIsAddingTask(true)}
              className="w-full px-6 py-4 flex items-center justify-between text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 transition-colors font-medium text-sm"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <span>Add a new task...</span>
              </div>
              <span className="text-xxs text-zinc-400 dark:text-zinc-500">Ctrl + N</span>
            </button>
          ) : (
            <form onSubmit={handleAddTask} className="p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60 pb-3 mb-2">
                <span className="font-bold text-sm text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                  <PlusCircle className="w-4 h-4" />
                  New Task Details
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="p-1 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Title input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Title</label>
                <input
                  type="text"
                  placeholder="Task title (e.g. Finish quarterly report)"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  required
                  autoFocus
                />
              </div>

              {/* Description input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Description</label>
                <textarea
                  placeholder="Task description & notes (optional)"
                  value={newDescription}
                  onChange={e => setNewDescription(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm min-h-[80px]"
                />
              </div>

              {/* Grid selectors */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Category selector */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Priority Selector */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Priority</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["low", "medium", "high"] as Priority[]).map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewPriority(p)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                          newPriority === p
                            ? p === "high"
                              ? "bg-rose-500 border-rose-500 text-white"
                              : p === "medium"
                              ? "bg-amber-500 border-amber-500 text-white"
                              : "bg-indigo-500 border-indigo-500 text-white"
                            : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        {p.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Due Date Picker */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Due Date</label>
                  <div className="relative">
                    <input
                      type="date"
                      value={newDueDate}
                      onChange={e => setNewDueDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                    />
                  </div>
                </div>

              </div>

              {/* Subtasks Builder */}
              <div className="flex flex-col gap-2 mt-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  Subtasks ({newSubtasks.length})
                </label>
                
                {/* Subtask list */}
                {newSubtasks.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-1 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800/50">
                    {newSubtasks.map((st, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                      >
                        <span className="truncate max-w-[150px]">{st.title}</span>
                        <button
                          type="button"
                          onClick={() => removeSubtaskFromNew(idx)}
                          className="text-zinc-400 hover:text-rose-500 p-0.5 rounded"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Subtask Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add step/subtask"
                    value={newSubtaskText}
                    onChange={e => setNewSubtaskText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubtaskToNew();
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSubtaskToNew}
                    className="px-3 py-1.5 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-750 text-xs font-semibold transition-colors"
                  >
                    Add Step
                  </button>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 mt-4 border-t border-zinc-100 dark:border-zinc-800/60 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-200 text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-650 hover:to-violet-750 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Create Task
                </button>
              </div>
            </form>
          )}
        </div>

        {/* TASK LIST HEADER & COUNTERS */}
        <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-900 pb-3">
          <h2 className="font-bold text-lg text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <span>Tasks</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
              {filteredTasks.length} found
            </span>
          </h2>
          <span className="text-xs text-zinc-400 dark:text-zinc-500">
            Click on a task to view details or edit
          </span>
        </div>

        {/* TASK CARDS LOOP */}
        <div className="flex flex-col gap-3">
          {filteredTasks.length === 0 ? (
            // EMPTY STATE
            <div className="py-20 flex flex-col items-center justify-center text-center p-6 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl bg-white/20 dark:bg-zinc-900/10">
              <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center text-indigo-500 mb-4 animate-bounce">
                <Info className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold mb-1">No Tasks Found</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mb-6">
                Try expanding your search query, choosing a different category/filter, or creating a new task to get started!
              </p>
              {!isAddingTask && (
                <button
                  onClick={() => setIsAddingTask(true)}
                  className="px-5 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold text-sm shadow-md transition-all"
                >
                  Create Task Now
                </button>
              )}
            </div>
          ) : (
            filteredTasks.map(task => {
              const categoryObj = categories.find(c => c.id === task.category);
              const colorMeta = categoryObj ? getCategoryColorClasses(categoryObj.color) : getCategoryColorClasses("zinc");
              const isOverdue = task.dueDate && task.dueDate < getTodayString() && !task.completed;
              const isDueToday = task.dueDate === getTodayString() && !task.completed;

              // Calculate Subtask Progress
              const subtasksTotal = task.subtasks.length;
              const subtasksDone = task.subtasks.filter(st => st.completed).length;
              const percentDone = subtasksTotal > 0 ? Math.round((subtasksDone / subtasksTotal) * 100) : 0;
              
              const isExpanded = expandedTaskIds[task.id];

              return (
                <div
                  key={task.id}
                  onClick={() => openEditDrawer(task)}
                  className={`group relative rounded-2xl border bg-white dark:bg-zinc-900 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer ${
                    task.completed 
                      ? "border-zinc-200/50 dark:border-zinc-800/40 opacity-70" 
                      : isOverdue
                      ? "border-rose-300 dark:border-rose-900/60 ring-1 ring-rose-200/50 dark:ring-rose-950/20"
                      : "border-zinc-200/80 dark:border-zinc-800/80"
                  }`}
                >
                  <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      
                      {/* Checkbox button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleComplete(task.id);
                        }}
                        className={`mt-1 flex-shrink-0 w-5.5 h-5.5 rounded-lg border transition-all flex items-center justify-center ${
                          task.completed
                            ? "bg-indigo-500 border-indigo-500 text-white"
                            : isOverdue
                            ? "border-rose-400 bg-rose-50 dark:bg-rose-950/20 text-rose-500 hover:bg-rose-100"
                            : "border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 hover:border-indigo-500 dark:hover:border-indigo-400"
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>

                      {/* Content details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          {/* Priority Badge */}
                          <span className={`text-xxs px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                            task.priority === "high"
                              ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                              : task.priority === "medium"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                              : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300"
                          }`}>
                            {task.priority}
                          </span>

                          {/* Category Badge */}
                          {categoryObj && (
                            <span className={`text-xxs px-2 py-0.5 rounded-full font-semibold border flex items-center gap-1 ${colorMeta.bg} ${colorMeta.text} ${colorMeta.border}`}>
                              {renderCategoryIcon(categoryObj.icon || "Folder", "w-2.5 h-2.5")}
                              {categoryObj.name}
                            </span>
                          )}

                          {/* Due Date Indicator */}
                          {task.dueDate && (
                            <span className={`text-xxs px-2 py-0.5 rounded-full font-semibold flex items-center gap-1.5 ${
                              isOverdue
                                ? "bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 border border-rose-200 dark:border-rose-900/40"
                                : isDueToday
                                ? "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-900/40"
                                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700"
                            }`}>
                              <Calendar className="w-2.5 h-2.5" />
                              <span>{task.dueDate}</span>
                              {isOverdue && <span className="font-bold uppercase tracking-tight text-[9px]">(Overdue)</span>}
                              {isDueToday && <span className="font-bold uppercase tracking-tight text-[9px]">(Today)</span>}
                            </span>
                          )}
                        </div>

                        {/* Title & Description */}
                        <h3 className={`text-base font-semibold leading-6 truncate ${
                          task.completed ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-800 dark:text-zinc-100"
                        }`}>
                          {task.title}
                        </h3>
                        {task.description && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                            {task.description}
                          </p>
                        )}

                        {/* Subtasks brief progress */}
                        {subtasksTotal > 0 && (
                          <div className="flex items-center gap-3 mt-2.5 max-w-xs">
                            <div className="w-20 bg-zinc-100 dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                                style={{ width: `${percentDone}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-semibold">
                              {subtasksDone}/{subtasksTotal} Subtasks ({percentDone}%)
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions and Expander */}
                    <div className="flex items-center gap-3 justify-end flex-shrink-0">
                      {/* Checkbox Subtask toggle */}
                      {subtasksTotal > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTaskExpanded(task.id);
                          }}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                          title="Expand checklist steps"
                        >
                          {isExpanded ? <ChevronDown className="w-4.5 h-4.5" /> : <ChevronRight className="w-4.5 h-4.5" />}
                        </button>
                      )}

                      {/* Edit Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditDrawer(task);
                        }}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Edit Task Details"
                      >
                        <Edit3 className="w-4.5 h-4.5" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTask(task.id);
                        }}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-500 dark:hover:text-rose-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </div>

                  {/* EXPANDED SUBTASK CHECKLIST (Quick access in list) */}
                  {subtasksTotal > 0 && isExpanded && (
                    <div
                      className="px-5 pb-5 border-t border-zinc-100 dark:border-zinc-800/50 pt-3 bg-zinc-50/50 dark:bg-zinc-950/20 flex flex-col gap-2 rounded-b-2xl"
                      onClick={(e) => e.stopPropagation()} // prevent opening drawer on checklist click
                    >
                      <h4 className="text-xxs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-1">
                        Steps Checklist
                      </h4>
                      <div className="flex flex-col gap-2">
                        {task.subtasks.map(st => (
                          <div key={st.id} className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleSubtask(task.id, st.id)}
                              className={`w-4 h-4 rounded border transition-colors flex items-center justify-center flex-shrink-0 ${
                                st.completed
                                  ? "bg-indigo-500 border-indigo-500 text-white"
                                  : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                              }`}
                            >
                              {st.completed && <Check className="w-3 h-3 stroke-[3]" />}
                            </button>
                            <span className={`text-xs ${
                              st.completed ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-700 dark:text-zinc-300"
                            }`}>
                              {st.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      </main>

      {/* RIGHT SIDE DETAILS / EDIT DRAWER */}
      {editingTask && (
        <div className="fixed inset-0 z-40 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={() => setEditingTask(null)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 h-full shadow-2xl p-6 flex flex-col gap-5 overflow-y-auto z-10 border-l border-zinc-200 dark:border-zinc-800 animate-slide-in-right">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
              <span className="font-bold text-base text-zinc-800 dark:text-zinc-100">
                Task Details
              </span>
              <button
                onClick={() => setEditingTask(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Editing fields */}
            <div className="flex flex-col gap-4 flex-1">
              
              {/* Edit Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  required
                />
              </div>

              {/* Edit Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Description</label>
                <textarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm min-h-[100px]"
                />
              </div>

              {/* Grid 2 column */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Edit Category */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Category</label>
                  <select
                    value={editCategory}
                    onChange={e => setEditCategory(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Edit Due Date */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Due Date</label>
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={e => setEditDueDate(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm"
                  />
                </div>

              </div>

              {/* Edit Priority */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Priority</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["low", "medium", "high"] as Priority[]).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setEditPriority(p)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        editPriority === p
                          ? p === "high"
                            ? "bg-rose-500 border-rose-500 text-white"
                            : p === "medium"
                            ? "bg-amber-500 border-amber-500 text-white"
                            : "bg-indigo-500 border-indigo-500 text-white"
                          : "border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subtasks Editor */}
              <div className="flex flex-col gap-2 border-t border-zinc-100 dark:border-zinc-800/80 pt-4 mt-2">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center justify-between">
                  <span>Subtasks checklist ({editSubtasks.length})</span>
                  {editSubtasks.length > 0 && (
                    <span className="text-[10px] text-zinc-400 font-normal">
                      ({editSubtasks.filter(st => st.completed).length} completed)
                    </span>
                  )}
                </label>

                {/* Subtask list */}
                {editSubtasks.length > 0 && (
                  <div className="flex flex-col gap-2 max-h-40 overflow-y-auto p-2 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/50 dark:border-zinc-800/50">
                    {editSubtasks.map(st => (
                      <div key={st.id} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/60">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleToggleSubtask(editingTask.id, st.id)}
                            className={`w-4.5 h-4.5 rounded border transition-colors flex items-center justify-center flex-shrink-0 ${
                              st.completed
                                ? "bg-indigo-500 border-indigo-500 text-white"
                                : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
                            }`}
                          >
                            {st.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>
                          <span className={`text-xs truncate ${
                            st.completed ? "line-through text-zinc-400 dark:text-zinc-500" : "text-zinc-700 dark:text-zinc-300"
                          }`}>
                            {st.title}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSubtaskFromEdit(st.id)}
                          className="text-zinc-400 hover:text-rose-500 p-0.5 rounded flex-shrink-0"
                          title="Remove subtask"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Subtask add input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add step/subtask..."
                    value={editSubtaskText}
                    onChange={e => setEditSubtaskText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addSubtaskToEdit();
                      }
                    }}
                    className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSubtaskToEdit}
                    className="px-3 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-755 text-xs font-semibold transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Creation Timestamp info */}
              <div className="text-[10px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 mt-auto pt-3">
                <Clock className="w-3.5 h-3.5" />
                <span>Created at: {new Date(editingTask.createdAt).toLocaleString("ko-KR")}</span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 border-t border-zinc-100 dark:border-zinc-800/80 pt-4">
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                className="flex-1 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-200 text-sm font-semibold transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="flex-1 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-650 text-white text-sm font-semibold shadow-md transition-colors"
              >
                Save Changes
              </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
