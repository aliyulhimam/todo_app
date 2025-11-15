"use client";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function TaskItem({ task }) {
  const { token } = useContext(AuthContext);

  const toggleDone = async () => {
    await fetch("/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ id: task.id, completed: !task.completed }),
    });
    window.location.reload();
  };

  const deleteTask = async () => {
    if (!confirm("Yakin hapus tugas ini?")) return;
    await fetch("/api/tasks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ id: task.id }),
    });
    window.location.reload();
  };

  return (
    <li
      className={`p-3 rounded-md flex justify-between items-center shadow-sm ${
        task.completed ? "bg-green-100" : "bg-gray-50"
      }`}
    >
      <div>
        <h4
          className={`font-semibold ${
            task.completed ? "line-through text-gray-500" : ""
          }`}
        >
          {task.title}
        </h4>
        <p className="text-sm text-gray-500">
          {task.category
            ? `${task.category} • ${task.priority} • ${task.deadline || ""}`
            : `${task.priority} • ${task.deadline || ""}`}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={toggleDone}
          className="text-sm bg-green-500 text-white px-3 py-1 rounded-md"
        >
          {task.completed ? "Batal" : "Selesai"}
        </button>
        <button
          onClick={deleteTask}
          className="text-sm bg-red-500 text-white px-3 py-1 rounded-md"
        >
          Hapus
        </button>
      </div>
    </li>
  );
}
