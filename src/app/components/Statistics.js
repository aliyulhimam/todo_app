"use client";
import { useEffect, useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Statistics() {
  const [tasks, setTasks] = useState([]);
  const { token } = useContext(AuthContext);

  useEffect(() => {
    (async () => {
      try {
        if (!token) {
          setTasks([]);
          return;
        }
        const res = await fetch("/api/tasks", { headers: { Authorization: `Bearer ${token}` } });
        const data = await res.json();

        if (data.error) {
          console.error("Error fetching tasks:", data.error);
          setTasks([]);
          return;
        }

        if (Array.isArray(data)) {
          setTasks(data);
        } else {
          setTasks([]);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setTasks([]);
      }
    })();
  }, [token]);

  const selesai = tasks.filter((t) => t.completed).length;
  const belum = tasks.filter((t) => !t.completed).length;

  const dataChart = [
    { name: "Selesai", value: selesai },
    { name: "Belum Selesai", value: belum },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="statistics-card bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-6 rounded-lg shadow-md dark:shadow-black/20">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-50">📊 Statistik Tugas</h2>
      
      {tasks.length > 0 ? (
        <div>
          <div className="chart-container flex justify-center mb-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
            <ResponsiveContainer width={300} height={250}>
              <PieChart>
                <Pie
                  data={dataChart}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {dataChart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1f2937", border: "1px solid #4b5563", color: "#f9fafb" }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="stat-card total bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 p-4 rounded">
              <p className="text-gray-700 dark:text-gray-300 text-sm">Total Tugas</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-300">{tasks.length}</p>
            </div>
            <div className="stat-card done bg-green-100 dark:bg-green-900/30 border border-green-200 dark:border-green-700 p-4 rounded">
              <p className="text-gray-700 dark:text-gray-300 text-sm">Selesai</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-300">{selesai}</p>
            </div>
            <div className="stat-card pending bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-700 p-4 rounded">
              <p className="text-gray-700 dark:text-gray-300 text-sm">Belum Selesai</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-300">{belum}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-gray-500 dark:text-gray-400">Belum ada tugas. Mulai buat tugas baru!</p>
      )}
    </div>
  );
}
