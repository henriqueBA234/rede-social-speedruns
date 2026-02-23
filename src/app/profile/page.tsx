"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Profile, Record as RecordType } from "@/lib/types";
import RecordCard from "@/components/RecordCard";
import { User, Save, Trophy } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [records, setRecords] = useState<RecordType[]>([]);
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string>();

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUserId(user.id);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      if (profileData) {
        setProfile(profileData);
        setDisplayName(profileData.display_name || "");
        setBio(profileData.bio || "");
      }

      const { data: recordsData } = await supabase
        .from("records")
        .select("*, profiles(*), games(*), categories(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setRecords((recordsData as RecordType[]) || []);
      setLoading(false);
    })();
  }, []);

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    await supabase
      .from("profiles")
      .update({ display_name: displayName, bio })
      .eq("id", userId);
    setProfile((p) => (p ? { ...p, display_name: displayName, bio } : p));
    setEditing(false);
    setSaving(false);
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-zinc-500">Carregando...</p>;
  }

  return (
    <div>
      {/* Profile header */}
      <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-2xl font-bold text-black">
            {profile?.display_name?.[0]?.toUpperCase() || <User className="h-7 w-7" />}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Nome de exibição"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Sua bio..."
                  rows={2}
                  className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-1.5 text-sm font-medium text-black"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {saving ? "Salvando..." : "Salvar"}
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="rounded-lg border border-zinc-700 px-4 py-1.5 text-sm text-zinc-400"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold">{profile?.display_name || profile?.username}</h2>
                  <button
                    onClick={() => setEditing(true)}
                    className="rounded-lg border border-zinc-700 px-3 py-1 text-xs text-zinc-400 hover:bg-zinc-800"
                  >
                    Editar
                  </button>
                </div>
                <p className="text-sm text-zinc-500">@{profile?.username}</p>
                {profile?.bio && <p className="mt-2 text-sm text-zinc-400">{profile.bio}</p>}
              </>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 flex gap-6 border-t border-zinc-800 pt-4">
          <div className="text-center">
            <p className="text-xl font-bold text-amber-400">{records.length}</p>
            <p className="text-xs text-zinc-500">Recordes</p>
          </div>
          <div className="text-center">
            <p className="text-xl font-bold text-amber-400">
              {records.reduce((sum, r) => sum + r.likes_count, 0)}
            </p>
            <p className="text-xs text-zinc-500">Likes</p>
          </div>
        </div>
      </div>

      {/* User records */}
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="h-5 w-5 text-amber-400" />
        <h3 className="text-lg font-semibold">Meus Recordes</h3>
      </div>

      {records.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-500">Nenhum recorde postado ainda.</p>
      ) : (
        <div className="space-y-4">
          {records.map((r) => (
            <RecordCard key={r.id} record={r} userId={userId} />
          ))}
        </div>
      )}
    </div>
  );
}
