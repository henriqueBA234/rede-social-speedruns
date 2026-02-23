"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Game, Category } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { Trophy, Send, Plus } from "lucide-react";

export default function SubmitPage() {
  const router = useRouter();
  const supabase = createClient();

  const [games, setGames] = useState<Game[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Form
  const [gameId, setGameId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [timeH, setTimeH] = useState("");
  const [timeM, setTimeM] = useState("");
  const [timeS, setTimeS] = useState("");
  const [timeMs, setTimeMs] = useState("");
  const [score, setScore] = useState("");
  const [categoryType, setCategoryType] = useState<string>("speedrun");

  // Novo jogo
  const [showNewGame, setShowNewGame] = useState(false);
  const [newGameName, setNewGameName] = useState("");

  useEffect(() => {
    supabase.from("games").select("*").order("name").then(({ data }) => {
      setGames(data || []);
    });
  }, []);

  useEffect(() => {
    if (!gameId) {
      setCategories([]);
      return;
    }
    supabase
      .from("categories")
      .select("*")
      .eq("game_id", gameId)
      .order("name")
      .then(({ data }) => {
        setCategories(data || []);
      });
  }, [gameId]);

  useEffect(() => {
    const cat = categories.find((c) => c.id === categoryId);
    if (cat) setCategoryType(cat.type);
  }, [categoryId, categories]);

  const handleAddGame = async () => {
    if (!newGameName.trim()) return;
    const { data, error } = await supabase
      .from("games")
      .insert({ name: newGameName.trim(), slug: slugify(newGameName.trim()) })
      .select()
      .single();
    if (error) {
      setError("Erro ao criar jogo: " + error.message);
      return;
    }
    setGames((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    setGameId(data.id);
    setShowNewGame(false);
    setNewGameName("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    if (!videoUrl.trim()) {
      setError("Link de vídeo é obrigatório (anti-cheat).");
      setLoading(false);
      return;
    }

    const totalMs =
      (parseInt(timeH || "0") * 3600 + parseInt(timeM || "0") * 60 + parseInt(timeS || "0")) * 1000 +
      parseInt(timeMs || "0");

    const { error: insertError } = await supabase.from("records").insert({
      user_id: user.id,
      game_id: gameId,
      category_id: categoryId,
      title,
      description: description || null,
      video_url: videoUrl,
      time_ms: categoryType === "speedrun" ? totalMs || null : null,
      score: categoryType === "highscore" ? parseInt(score) || null : null,
    });

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 flex items-center gap-3">
        <Trophy className="h-6 w-6 text-amber-400" />
        <h1 className="text-2xl font-bold">Postar Recorde</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Game */}
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Jogo</label>
          {!showNewGame ? (
            <div className="flex gap-2">
              <select
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                required
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="">Selecionar jogo...</option>
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewGame(true)}
                className="rounded-lg border border-zinc-700 px-3 text-zinc-400 transition hover:bg-zinc-800"
                title="Adicionar novo jogo"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={newGameName}
                onChange={(e) => setNewGameName(e.target.value)}
                placeholder="Nome do jogo"
                className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddGame}
                className="rounded-lg bg-amber-500 px-3 text-sm font-medium text-black"
              >
                Criar
              </button>
              <button
                type="button"
                onClick={() => setShowNewGame(false)}
                className="rounded-lg border border-zinc-700 px-3 text-sm text-zinc-400"
              >
                Voltar
              </button>
            </div>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Categoria</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            disabled={!gameId}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none disabled:opacity-50"
          >
            <option value="">Selecionar categoria...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.type})
              </option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Título</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Ex: WR Any% em 15:32!"
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {/* Time (speedrun) */}
        {categoryType === "speedrun" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">Tempo</label>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <input
                  type="number"
                  min="0"
                  value={timeH}
                  onChange={(e) => setTimeH(e.target.value)}
                  placeholder="H"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-center text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="mt-0.5 block text-center text-xs text-zinc-500">horas</span>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={timeM}
                  onChange={(e) => setTimeM(e.target.value)}
                  placeholder="M"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-center text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="mt-0.5 block text-center text-xs text-zinc-500">min</span>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="59"
                  value={timeS}
                  onChange={(e) => setTimeS(e.target.value)}
                  placeholder="S"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-center text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="mt-0.5 block text-center text-xs text-zinc-500">seg</span>
              </div>
              <div>
                <input
                  type="number"
                  min="0"
                  max="999"
                  value={timeMs}
                  onChange={(e) => setTimeMs(e.target.value)}
                  placeholder="MS"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-center text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="mt-0.5 block text-center text-xs text-zinc-500">ms</span>
              </div>
            </div>
          </div>
        )}

        {/* Score (highscore) */}
        {categoryType === "highscore" && (
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-300">Pontuação</label>
            <input
              type="number"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Ex: 999999"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
            />
          </div>
        )}

        {/* Video URL */}
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">
            Link do Vídeo <span className="text-red-400">*</span>
          </label>
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            required
            placeholder="https://youtube.com/watch?v=..."
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-zinc-500">
            Vídeo obrigatório para validação. YouTube, Twitch ou link direto.
          </p>
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-medium text-zinc-300">Descrição</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Conte sobre sua run, strats utilizadas..."
            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 py-3 font-semibold text-black transition hover:bg-amber-400 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          {loading ? "Enviando..." : "Publicar Recorde"}
        </button>
      </form>
    </div>
  );
}
