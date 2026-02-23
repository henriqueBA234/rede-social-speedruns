"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";
import { Game, Category, Record as RecordType } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { BarChart3, Medal, Clock, Target } from "lucide-react";
import Link from "next/link";

interface Props {
  games: Game[];
}

export default function LeaderboardClient({ games }: Props) {
  const supabase = createClient();
  const [selectedGame, setSelectedGame] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [records, setRecords] = useState<RecordType[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedGame) {
      setCategories([]);
      setSelectedCategory("");
      return;
    }
    supabase
      .from("categories")
      .select("*")
      .eq("game_id", selectedGame)
      .order("name")
      .then(({ data }) => {
        setCategories(data || []);
        if (data && data.length > 0) setSelectedCategory(data[0].id);
      });
  }, [selectedGame]);

  useEffect(() => {
    if (!selectedCategory) {
      setRecords([]);
      return;
    }
    setLoading(true);
    const cat = categories.find((c) => c.id === selectedCategory);
    const isSpeedrun = cat?.type === "speedrun";

    let query = supabase
      .from("records")
      .select("*, profiles(*), games(*), categories(*)")
      .eq("category_id", selectedCategory)
      .neq("status", "rejected");

    if (isSpeedrun) {
      query = query.not("time_ms", "is", null).order("time_ms", { ascending: true });
    } else {
      query = query.not("score", "is", null).order("score", { ascending: false });
    }

    query.limit(50).then(({ data }) => {
      setRecords((data as RecordType[]) || []);
      setLoading(false);
    });
  }, [selectedCategory]);

  const currentCat = categories.find((c) => c.id === selectedCategory);

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <BarChart3 className="h-6 w-6 text-amber-400" />
        <h1 className="text-2xl font-bold">Leaderboard</h1>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={selectedGame}
          onChange={(e) => setSelectedGame(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
        >
          <option value="">Selecionar jogo...</option>
          {games.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>

        {categories.length > 0 && (
          <div className="flex gap-1">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  selectedCategory === c.id
                    ? "bg-amber-500 font-medium text-black"
                    : "border border-zinc-700 text-zinc-400 hover:bg-zinc-800"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      {!selectedGame && (
        <p className="py-12 text-center text-sm text-zinc-500">
          Selecione um jogo para ver o leaderboard.
        </p>
      )}

      {loading && (
        <p className="py-12 text-center text-sm text-zinc-500">Carregando...</p>
      )}

      {!loading && selectedCategory && records.length === 0 && (
        <p className="py-12 text-center text-sm text-zinc-500">
          Nenhum recorde nesta categoria ainda.
        </p>
      )}

      {!loading && records.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50 text-left text-xs text-zinc-500">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Jogador</th>
                <th className="px-4 py-3 font-medium">
                  {currentCat?.type === "speedrun" ? "Tempo" : "Pontuação"}
                </th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Status</th>
                <th className="px-4 py-3 font-medium">Vídeo</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r, i) => (
                <tr
                  key={r.id}
                  className={`border-b border-zinc-800/50 transition hover:bg-zinc-800/30 ${
                    i < 3 ? "bg-zinc-900/30" : ""
                  }`}
                >
                  <td className="px-4 py-3">
                    {i === 0 ? (
                      <Medal className="h-5 w-5 text-amber-400" />
                    ) : i === 1 ? (
                      <Medal className="h-5 w-5 text-zinc-400" />
                    ) : i === 2 ? (
                      <Medal className="h-5 w-5 text-amber-700" />
                    ) : (
                      <span className="text-sm text-zinc-500">{i + 1}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-zinc-200">
                      {r.profiles?.display_name || r.profiles?.username}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {currentCat?.type === "speedrun" && r.time_ms ? (
                      <span className="inline-flex items-center gap-1 text-sm font-mono text-blue-400">
                        <Clock className="h-3 w-3" />
                        {formatTime(r.time_ms)}
                      </span>
                    ) : r.score ? (
                      <span className="inline-flex items-center gap-1 text-sm font-mono text-purple-400">
                        <Target className="h-3 w-3" />
                        {r.score.toLocaleString()}
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs ${
                        r.status === "verified"
                          ? "bg-green-400/10 text-green-400"
                          : "bg-yellow-400/10 text-yellow-400"
                      }`}
                    >
                      {r.status === "verified" ? "Verificado" : "Pendente"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={r.video_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-amber-400 hover:underline"
                    >
                      Assistir
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
