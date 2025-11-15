"use client";
import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function TaskForm({ onAdd }) {
  const { token } = useContext(AuthContext);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Normal");
  const [deadline, setDeadline] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ title, priority, deadline }),
    });
    setTitle("");
    setDeadline("");
    setPriority("Normal");
    onAdd();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2 mb-4 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-800">
      <input
        type="text"
        placeholder="Tambahkan tugas baru..."
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1 border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
        required
      />
      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
      >
        <option value="Rendah">🟢 Rendah</option>
        <option value="Normal">🟡 Normal</option>
        <option value="Tinggi">🔴 Tinggi</option>
      </select>

      <input
        type="date"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
        className="border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
      />

      <button type="submit" className="bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-500 text-white px-4 py-2 rounded transition">
        Tambah
      </button>
    </form>
  );
}
