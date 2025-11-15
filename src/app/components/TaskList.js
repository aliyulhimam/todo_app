"use client";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";

export default function TaskList({ filterPriority, filterDate }) {
  const { token } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [editTask, setEditTask] = useState(null);
  const [editText, setEditText] = useState("");
  const [editPriority, setEditPriority] = useState("Normal");
  const [editDeadline, setEditDeadline] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await fetch("/api/tasks", {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();

        if (data.error) {
          console.error("Error fetching tasks:", data.error);
          setTasks([]);
          return;
        }

        if (Array.isArray(data)) {
          // Normalize tasks: ensure completed boolean and default fields
          let normalized = data.map((t) => ({
            id: t.id,
            title: t.title,
            priority: t.priority || "Normal",
            deadline: t.deadline || "",
            completed: typeof t.completed !== "undefined" ? Boolean(t.completed) : false,
          }));

          if (filterPriority)
            normalized = normalized.filter((t) => t.priority === filterPriority);
          if (filterDate)
            normalized = normalized.filter((t) => t.deadline === filterDate);

          setTasks(normalized);
        } else {
          setTasks([]);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setTasks([]);
      }
    };
    fetchTasks();
  }, [filterPriority, filterDate, token]);

  const toggleStatus = async (id, currentCompleted) => {
    const newCompleted = !currentCompleted;
    try {
      await fetch(`/api/tasks`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id, completed: newCompleted }),
      });
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: newCompleted } : t)));
    } catch (e) {
      console.error("Toggle status error:", e);
    }
  };

  const deleteTask = async (id) => {
    if (!confirm("Yakin ingin menghapus tugas ini?")) return;
    try {
      await fetch(`/api/tasks`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id }),
      });
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      console.error("Delete error:", e);
    }
  };

  const startEdit = (task) => {
    setEditTask(task.id);
    setEditText(task.title);
    setEditPriority(task.priority);
    setEditDeadline(task.deadline);
  };

  const saveEdit = async (id) => {
    try {
      await fetch(`/api/tasks`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id, title: editText, priority: editPriority, deadline: editDeadline }),
      });
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, title: editText, priority: editPriority, deadline: editDeadline } : t))
      );
      setEditTask(null);
    } catch (e) {
      console.error("Save edit error:", e);
    }
  };

  return (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">Belum ada tugas.</p>
      ) : (
        tasks.map((t) => (
          <div
            key={t.id}
            className={`p-3 rounded border flex justify-between items-center transition ${
              t.completed
                ? "bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700 text-gray-900 dark:text-gray-50"
                : "bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-50"
            }`}
          >
            <div className="flex-1">
              {editTask === t.id ? (
                <div className="flex flex-col gap-2">
                  <input
                    className="border border-gray-300 dark:border-gray-700 p-1 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <select
                    className="border border-gray-300 dark:border-gray-700 p-1 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                  >
                    <option value="Tinggi">Tinggi</option>
                    <option value="Normal">Normal</option>
                    <option value="Rendah">Rendah</option>
                  </select>
                  <input
                    type="date"
                    className="border border-gray-300 dark:border-gray-700 p-1 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                    value={editDeadline}
                    onChange={(e) => setEditDeadline(e.target.value)}
                  />
                </div>
              ) : (
                <>
                  <h3 className={`font-semibold ${t.completed ? "line-through opacity-60" : ""}`}>{t.title}</h3>
                  <p className="text-sm opacity-75">
                    <strong>Prioritas:</strong> {t.priority || "Normal"} |{" "}
                    <strong>Batas:</strong> {t.deadline || "-"}
                  </p>
                </>
              )}
            </div>

            <div className="flex gap-2">
              {editTask === t.id ? (
                <button
                  onClick={() => saveEdit(t.id)}
                  className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded transition"
                >
                  💾 Simpan
                </button>
              ) : (
                <>
                  <button
                    onClick={() => toggleStatus(t.id, t.completed)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded transition"
                  >
                    {t.completed ? "↩️ Belum" : "✅ Selesai"}
                  </button>
                  <button
                    onClick={() => startEdit(t)}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-2 py-1 rounded transition"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => deleteTask(t.id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded transition"
                  >
                    🗑️ Hapus
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
