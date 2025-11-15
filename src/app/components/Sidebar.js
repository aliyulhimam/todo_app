"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useContext } from "react";
import { LayoutDashboard, CheckSquare, Calendar, FolderOpen, LogOut } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);

  // Don't show sidebar on login/register pages
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const menu = [
    { id: "dashboard", name: "Dashboard", icon: <LayoutDashboard size={20} />, path: "/" },
    { id: "tasks", name: "Tasks", icon: <CheckSquare size={20} />, path: "/tasks" },
    { id: "meeting", name: "Meeting", icon: <Calendar size={20} />, path: "/meeting" },
    { id: "projects", name: "Project", icon: <FolderOpen size={20} />, path: "/projects" },
  ];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="h-screen w-64 bg-white dark:bg-gray-900 text-gray-900 dark:text-white flex flex-col py-6 px-3 fixed left-0 top-0 border-r border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-xl font-bold">🧠 To-Do</h1>
        <ThemeToggle />
      </div>
      
      {user && (
        <div className="mb-6 p-3 bg-gray-100 dark:bg-gray-800 rounded">
          <p className="text-sm text-gray-600 dark:text-gray-400">Welcome,</p>
          <p className="font-semibold truncate text-gray-900 dark:text-white">{user.username || user.email}</p>
        </div>
      )}

      <ul className="space-y-3 flex-1">
        {menu.map((item) => {
          const isActive = pathname === item.path;
          return (
            <li key={item.id}>
              <Link
                href={item.path}
                className={`flex items-center gap-3 px-4 py-2 rounded-md transition ${
                  isActive 
                    ? "bg-blue-600 text-white dark:bg-blue-600" 
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-red-100 dark:hover:bg-red-600 transition text-red-600 dark:text-red-400 w-full"
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </div>
  );
}
