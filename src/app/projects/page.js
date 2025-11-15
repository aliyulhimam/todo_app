"use client";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";
import ProtectedRoute from "../components/ProtectedRoute";

export default function ProjectsPage() {
  const { token } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Aktif");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/projects', {
          headers: { "Authorization": `Bearer ${token}` }
        });
        const data = await res.json();
        if (Array.isArray(data)) setProjects(data);
        else setProjects([]);
      } catch (e) {
        console.error(e);
        setProjects([]);
      }
    })();
  }, [token]);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects', {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) setProjects(data);
      else setProjects([]);
    } catch (e) {
      console.error(e);
      setProjects([]);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();

    if (!name) {
      alert("Nama project harus diisi!");
      return;
    }

    try {
      if (editId) {
        await fetch('/api/projects', { method: 'PUT', headers: { 'Content-Type': 'application/json', "Authorization": `Bearer ${token}` }, body: JSON.stringify({ id: editId, name, description, status }) });
        setEditId(null);
      } else {
        await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json', "Authorization": `Bearer ${token}` }, body: JSON.stringify({ name, description, status }) });
      }
      setName(''); setDescription(''); setStatus('Aktif');
      await fetchProjects();
    } catch (e) {
      console.error(e);
      alert('Gagal menyimpan project');
    }
  };

  const handleEdit = (project) => {
    setName(project.name);
    setDescription(project.description || '');
    setStatus(project.status || 'Aktif');
    setEditId(project.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus project ini?")) return;
    try {
      await fetch('/api/projects', { method: 'DELETE', headers: { 'Content-Type': 'application/json', "Authorization": `Bearer ${token}` }, body: JSON.stringify({ id }) });
      await fetchProjects();
    } catch (e) { console.error(e); }
  };

  const statusColors = {
    Aktif: "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700",
    "Dalam Proses": "bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700",
    Selesai: "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700",
    "Ditangguhkan": "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700",
  };

  const statusBadge = {
    Aktif: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-300",
    "Dalam Proses": "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-300",
    Selesai: "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300",
    "Ditangguhkan": "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-300",
  };

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-white dark:bg-gray-950">
        <Sidebar />

        <div className="ml-64 flex-1 p-8 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50">
          <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-50">📁 Kelola Project</h1>

          {/* Form */}
          <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-lg shadow-md dark:shadow-black/20 mb-8">
          <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-50">
            {editId ? "✏️ Edit Project" : "➕ Tambah Project Baru"}
          </h2>
          <form onSubmit={handleAddProject}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-300">Nama Project</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama project..."
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-300">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                >
                  <option>Aktif</option>
                  <option>Dalam Proses</option>
                  <option>Selesai</option>
                  <option>Ditangguhkan</option>
                </select>
              </div>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2 text-gray-900 dark:text-gray-300">Deskripsi</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan tentang project ini..."
                className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-50"
                rows="4"
              />
            </div>
            <button
              type="submit"
              className={`${
                editId ? "bg-yellow-600 hover:bg-yellow-700" : "bg-green-600 hover:bg-green-700"
              } text-white px-6 py-2 rounded transition`}
            >
              {editId ? "💾 Perbarui Project" : "➕ Tambah Project"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId(null);
                  setName("");
                  setDescription("");
                  setStatus("Aktif");
                }}
                className="ml-2 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded transition"
              >
                ❌ Batal
              </button>
            )}
          </form>
        </div>

        {/* Project List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.length > 0 ? (
            projects.map((project) => (
              <div
                key={project.id}
                className={`border-2 p-6 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 border-gray-200 dark:border-gray-800`}
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-bold flex-1">{project.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusBadge[project.status]}`}>
                    {project.status}
                  </span>
                </div>

                {project.description && (
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                    {project.description}
                  </p>
                )}

                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                  📅 Dibuat: {project.created_at || project.createdAt}
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(project)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-sm transition"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm transition"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">📭 Belum ada project. Buat project baru!</p>
            </div>
          )}
        </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
