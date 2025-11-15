"use client";
import Sidebar from "../components/Sidebar";
import ProtectedRoute from "../components/ProtectedRoute";
import MeetingSchedule from "../components/MeetingSchedule";

export default function MeetingPage() {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-white dark:bg-gray-950">
        <Sidebar />

        <div className="ml-64 flex-1 p-8 bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-50">
          <MeetingSchedule />
        </div>
      </div>
    </ProtectedRoute>
  );
}
