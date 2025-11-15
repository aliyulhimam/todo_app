"use client";
import { useState, useEffect } from "react";

export default function NotificationBell({ meetings }) {
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [nowMeetings, setNowMeetings] = useState([]);

  useEffect(() => {
    const checkMeetings = () => {
      const now = new Date();
      const currentDate = now.toISOString().split("T")[0]; // YYYY-MM-DD
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM

      // Find meetings happening now (within 5 minutes)
      const happening = meetings.filter((m) => {
        const mDate = m.date;
        const mTime = m.time;
        const meetingDateTime = new Date(`${mDate}T${mTime}`);
        const timeDiff = Math.abs(now - meetingDateTime) / 1000 / 60; // minutes
        return timeDiff <= 5 && mDate === currentDate;
      });

      // Find upcoming meetings today
      const upcoming = meetings.filter((m) => {
        const mDate = m.date;
        const mTime = m.time;
        return mDate === currentDate && mTime > currentTime && mTime <= now.toTimeString().slice(0, 5).split(":")[0] + (parseInt(now.toTimeString().slice(3, 5)) + 30).toString().padStart(2, "0");
      });

      setNowMeetings(happening);
      setUpcomingCount(upcoming.length + happening.length);

      // Show desktop notification if meeting is happening now
      if (happening.length > 0 && Notification.permission === "granted") {
        happening.forEach((m) => {
          new Notification(`🔔 Meeting Dimulai: ${m.title}`, {
            body: `Waktu: ${m.time} | ${m.description || ""}`,
            icon: "🧠",
            tag: `meeting-${m.id}`,
            requireInteraction: true,
          });
        });
      }
    };

    // Check every minute
    checkMeetings();
    const interval = setInterval(checkMeetings, 60000);
    return () => clearInterval(interval);
  }, [meetings]);

  // Request notification permission on first load
  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  return (
    <div className="relative">
      <button className="relative p-2 text-xl hover:opacity-70">
        🔔
        {upcomingCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
            {upcomingCount}
          </span>
        )}
      </button>

      {nowMeetings.length > 0 && (
        <div className="absolute right-0 mt-2 w-64 bg-red-50 border-2 border-red-500 rounded-lg p-4 shadow-lg z-50">
          <h3 className="font-bold text-red-700 mb-2">🚨 Meeting Dimulai Sekarang!</h3>
          {nowMeetings.map((m) => (
            <div key={m.id} className="mb-2 p-2 bg-white rounded border-l-4 border-red-500">
              <p className="font-semibold text-sm">{m.title}</p>
              <p className="text-xs text-gray-600">⏰ {m.time}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
