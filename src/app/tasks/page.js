"use client";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ProtectedRoute from "../components/ProtectedRoute";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";

export default function TasksPage() {
  const [refresh, setRefresh] = useState(false);
  const [filterPriority, setFilterPriority] = useState("");
  const [filterDate, setFilterDate] = useState("");

  const handleAdd = () => setRefresh(!refresh);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-white dark:bg-gray-950">
        <Sidebar />

      <div className="ml-64 flex-1 p-8 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50">
        <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-50">📋 Daftar Tugas</h1>

        {/* Filter */}
        <div className="flex flex-wrap gap-2 mb-4 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-800">
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
          >
            <option value="">Semua Prioritas</option>
            <option value="Tinggi">🔴 Tinggi</option>
            <option value="Normal">🟡 Normal</option>
            <option value="Rendah">🟢 Rendah</option>
          </select>

          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
          />
        </div>

        <TaskForm onAdd={handleAdd} />
        <TaskList
          key={refresh}
          filterPriority={filterPriority}
          filterDate={filterDate}
        />
      </div>
    </div>
    </ProtectedRoute>
  );
}
