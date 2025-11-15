"use client";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import ProtectedRoute from "./components/ProtectedRoute";
import Statistics from "./components/Statistics";

export default function Dashboard() {
  const [refresh, setRefresh] = useState(false);

  const handleAdd = () => setRefresh(!refresh);

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-white dark:bg-gray-950">
        <Sidebar />

        <div className="ml-64 flex-1 p-8 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50">
          <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-50">📊 Dashboard</h1>
          <Statistics key={refresh} />
        </div>
      </div>
    </ProtectedRoute>
  );
}
