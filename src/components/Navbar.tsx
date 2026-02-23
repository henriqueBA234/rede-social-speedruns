"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { User } from "@supabase/supabase-js";
import {
  Trophy,
  PlusCircle,
  BarChart3,
  User as UserIcon,
  LogOut,
  Menu,
  X,
  Gamepad2,
} from "lucide-react";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [open, setOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Trophy className="h-5 w-5 text-amber-400" />
          <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            SpeedRec
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 md:flex">
          <NavLink href="/" icon={<Gamepad2 className="h-4 w-4" />} label="Feed" />
          <NavLink href="/leaderboard" icon={<BarChart3 className="h-4 w-4" />} label="Leaderboard" />
          {user && (
            <>
              <NavLink href="/submit" icon={<PlusCircle className="h-4 w-4" />} label="Postar" />
              <NavLink href="/profile" icon={<UserIcon className="h-4 w-4" />} label="Perfil" />
              <button
                onClick={handleLogout}
                className="ml-2 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" /> Sair
              </button>
            </>
          )}
          {!user && (
            <Link
              href="/login"
              className="ml-2 rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-medium text-black transition hover:bg-amber-400"
            >
              Entrar
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-zinc-400" onClick={() => setOpen(!open)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-zinc-800 bg-zinc-950 px-4 pb-4 md:hidden">
          <MobileLink href="/" label="Feed" onClick={() => setOpen(false)} />
          <MobileLink href="/leaderboard" label="Leaderboard" onClick={() => setOpen(false)} />
          {user ? (
            <>
              <MobileLink href="/submit" label="Postar Recorde" onClick={() => setOpen(false)} />
              <MobileLink href="/profile" label="Perfil" onClick={() => setOpen(false)} />
              <button
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                className="block w-full py-2 text-left text-sm text-red-400"
              >
                Sair
              </button>
            </>
          ) : (
            <MobileLink href="/login" label="Entrar" onClick={() => setOpen(false)} />
          )}
        </div>
      )}
    </nav>
  );
}

function NavLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
    >
      {icon}
      {label}
    </Link>
  );
}

function MobileLink({ href, label, onClick }: { href: string; label: string; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="block py-2 text-sm text-zinc-300">
      {label}
    </Link>
  );
}
