"use client";
import { useState, useEffect } from "react";

export default function Settings() {
  const [darkMode, setDarkMode] = useState(
    typeof window !== "undefined" && localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-3">⚙️ Pengaturan</h2>
      <div className="flex items-center justify-between border p-3 rounded-md">
        <span>Mode Gelap</span>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`px-3 py-1 rounded ${
            darkMode ? "bg-yellow-400 text-black" : "bg-gray-800 text-white"
          }`}
        >
          {darkMode ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
    </div>
  );
}
