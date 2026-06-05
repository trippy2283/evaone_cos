import { useState } from "react";
import { Menu, LogOut, User, Sun, Moon } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "./ui/dropdown-menu";
import { useNavigate } from "react-router-dom";

export default function Header({ onMenu, title, subtitle }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const initials = (user?.name || user?.email || "U").slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 px-4 md:px-8 flex items-center gap-3 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl">
      <button
        onClick={onMenu}
        data-testid="header-menu-button"
        className="md:hidden text-zinc-400 hover:text-white p-2 -ml-2 rounded-lg hover:bg-white/5 transition-colors"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" strokeWidth={1.5} />
      </button>

      <div className="flex-1 min-w-0">
        <h1
          data-testid="header-title"
          className="text-base sm:text-lg font-medium text-white tracking-tight truncate"
          style={{ fontFamily: 'Outfit' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-zinc-500 truncate hidden sm:block">{subtitle}</p>
        )}
      </div>

      <button
        onClick={toggle}
        data-testid="theme-toggle"
        className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? <Sun className="w-4 h-4" strokeWidth={1.5} /> : <Moon className="w-4 h-4" strokeWidth={1.5} />}
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            data-testid="user-menu-trigger"
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-400 text-black text-xs font-semibold flex items-center justify-center">
              {initials}
            </div>
            <span className="hidden sm:inline text-sm text-zinc-300 max-w-[120px] truncate">
              {user?.name || user?.email}
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="bg-[#121212] border-white/10 text-white w-56">
          <DropdownMenuLabel className="text-zinc-400 font-normal text-xs">
            {user?.email}
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-white/5" />
          <DropdownMenuItem
            onClick={() => navigate("/settings")}
            data-testid="menu-account"
            className="cursor-pointer focus:bg-white/10 focus:text-white"
          >
            <User className="w-4 h-4 mr-2" strokeWidth={1.5} /> Account
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={async () => { await logout(); navigate("/login"); }}
            data-testid="menu-logout"
            className="cursor-pointer focus:bg-white/10 focus:text-white"
          >
            <LogOut className="w-4 h-4 mr-2" strokeWidth={1.5} /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
