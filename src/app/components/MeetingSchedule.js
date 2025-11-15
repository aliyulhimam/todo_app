"use client";
import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

export default function MeetingSchedule() {
  const { token } = useContext(AuthContext);
  const [meetings, setMeetings] = useState([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);

  const fetchMeetings = async () => {
    try {
      const res = await fetch("/api/meetings", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) setMeetings(data.sort((a,b)=> new Date(`${a.date}T${a.time}`) - new Date(`${b.date}T${b.time}`)));
      else setMeetings([]);
    } catch (e) {
      console.error(e);
      setMeetings([]);
    }
  };

  useEffect(() => {
    (async () => {
      await fetchMeetings();
    })();
  }, []);

  const handleAddMeeting = async (e) => {
    e.preventDefault();
    if (!title || !date || !time) {
      alert("Judul, tanggal, dan waktu harus diisi!");
      return;
    }

    try {
      if (editId) {
        await fetch("/api/meetings", {
          method: "PUT",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({ id: editId, title, date, time, description }),
        });
        setEditId(null);
      } else {
        await fetch("/api/meetings", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
          body: JSON.stringify({ title, date, time, description }),
        });
      }
      setTitle(""); setDate(""); setTime(""); setDescription("");
      await fetchMeetings();
    } catch (e) {
      console.error(e);
      alert('Gagal menyimpan meeting');
    }
  };

  const handleEdit = (meeting) => {
    setTitle(meeting.title); setDate(meeting.date); setTime(meeting.time); setDescription(meeting.description||""); setEditId(meeting.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus jadwal meeting ini?")) return;
    try {
      await fetch("/api/meetings", { method: "DELETE", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }, body: JSON.stringify({ id }) });
      await fetchMeetings();
    } catch (e) { console.error(e); }
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-lg shadow-md dark:shadow-black/20">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">📅 Jadwal Meeting</h2>
        <NotificationBell meetings={meetings} />
      </div>

      <form onSubmit={handleAddMeeting} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">Judul Meeting</label>
            <input type="text" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Nama meeting..." className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">Tanggal</label>
            <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">Waktu</label>
            <input type="time" value={time} onChange={(e)=>setTime(e.target.value)} className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50" required />
          </div>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-900 dark:text-gray-50 mb-1">Deskripsi (Opsional)</label>
          <textarea value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Catatan tentang meeting..." className="w-full border border-gray-300 dark:border-gray-700 p-2 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50" rows="3" />
        </div>
        <button type="submit" className={`${editId ? "bg-yellow-600 hover:bg-yellow-700" : "bg-green-600 hover:bg-green-700"} text-white px-4 py-2 rounded transition`}>{editId ? "💾 Perbarui Meeting" : "➕ Tambah Meeting"}</button>
        {editId && (<button type="button" onClick={()=>{ setEditId(null); setTitle(""); setDate(""); setTime(""); setDescription(""); }} className="ml-2 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">❌ Batal</button>)}
      </form>

      {meetings.length > 0 ? (
        <div className="space-y-3">
          {meetings.map((meeting)=> (
            <div key={meeting.id} className="border border-blue-200 dark:border-blue-800 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-gray-50">{meeting.title}</h3>
                  <p className="text-sm text-gray-700 dark:text-gray-300">📅 {meeting.date} 🕐 {meeting.time}</p>
                  {meeting.description && (<p className="text-sm text-gray-700 dark:text-gray-300 mt-2">{meeting.description}</p>)}
                </div>
                <div className="flex gap-2 ml-4">
                  <button onClick={()=>handleEdit(meeting)} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition">✏️ Edit</button>
                  <button onClick={()=>handleDelete(meeting.id)} className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition">🗑️ Hapus</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-500 dark:text-gray-400">Belum ada jadwal meeting</p>
      )}
    </div>
  );
}
