import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

const TITLES = {
  "/dashboard": { title: "Dashboard", subtitle: "Your executive command center" },
  "/boardroom": { title: "Boardroom AI", subtitle: "Counsel from your virtual executive team" },
  "/projects": { title: "Projects", subtitle: "Organize your initiatives" },
  "/tasks": { title: "Tasks", subtitle: "Manage priorities and momentum" },
  "/documents": { title: "Documents", subtitle: "Notes, briefs, and knowledge" },
  "/settings": { title: "Settings", subtitle: "Profile, theme, and modules" },
};

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const match = Object.keys(TITLES).find((k) => location.pathname.startsWith(k));
  const { title, subtitle } = TITLES[match] || { title: "EvaOne" };

  return (
    <div className="flex min-h-screen bg-[#0A0A0A] text-white">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenu={() => setOpen(true)} title={title} subtitle={subtitle} />
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden page-fade-in" key={location.pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
