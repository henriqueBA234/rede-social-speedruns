"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { Record as RecordType } from "@/lib/types";
import { formatTime, timeAgo, getVideoEmbedUrl } from "@/lib/utils";
import {
  Heart,
  MessageCircle,
  Flag,
  ExternalLink,
  Clock,
  Target,
  Shield,
  ShieldAlert,
  Play,
} from "lucide-react";

interface Props {
  record: RecordType;
  userId?: string;
  showEmbed?: boolean;
}

export default function RecordCard({ record, userId, showEmbed = false }: Props) {
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(record.likes_count);
  const [showVideo, setShowVideo] = useState(showEmbed);
  const supabase = createClient();

  const handleLike = async () => {
    if (!userId) return;
    if (liked) {
      await supabase.from("likes").delete().match({ user_id: userId, record_id: record.id });
      setLiked(false);
      setLikesCount((c) => c - 1);
    } else {
      await supabase.from("likes").insert({ user_id: userId, record_id: record.id });
      setLiked(true);
      setLikesCount((c) => c + 1);
    }
  };

  const handleFlag = async () => {
    if (!userId) return;
    const reason = prompt("Motivo do report:");
    if (!reason) return;
    await supabase.from("flags").insert({ user_id: userId, record_id: record.id, reason });
    alert("Report enviado. Obrigado por ajudar a comunidade!");
  };

  const embedUrl = getVideoEmbedUrl(record.video_url);
  const statusColors = {
    pending: "text-yellow-400 bg-yellow-400/10",
    verified: "text-green-400 bg-green-400/10",
    rejected: "text-red-400 bg-red-400/10",
  };
  const statusIcons = {
    pending: <Clock className="h-3 w-3" />,
    verified: <Shield className="h-3 w-3" />,
    rejected: <ShieldAlert className="h-3 w-3" />,
  };

  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-900/50 transition hover:border-zinc-700">
      {/* Header */}
      <div className="flex items-start gap-3 p-4 pb-2">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-sm font-bold text-black">
          {record.profiles?.display_name?.[0]?.toUpperCase() || "?"}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-zinc-100">
              {record.profiles?.display_name || record.profiles?.username}
            </span>
            <span className="text-xs text-zinc-500">{timeAgo(record.created_at)}</span>
            <span
              className={`ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${statusColors[record.status]}`}
            >
              {statusIcons[record.status]}
              {record.status === "pending" ? "Pendente" : record.status === "verified" ? "Verificado" : "Rejeitado"}
            </span>
          </div>
          <h3 className="mt-0.5 font-semibold text-zinc-100">{record.title}</h3>
        </div>
      </div>

      {/* Game & Category tags */}
      <div className="flex flex-wrap gap-2 px-4 pb-2">
        {record.games && (
          <Link
            href={`/game/${record.games.slug}`}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300 transition hover:bg-zinc-700"
          >
            🎮 {record.games.name}
          </Link>
        )}
        {record.categories && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-xs text-amber-400">
            {record.categories.type === "speedrun" ? "⚡" : "🏆"} {record.categories.name}
          </span>
        )}
        {record.time_ms && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs text-blue-400">
            <Clock className="h-3 w-3" /> {formatTime(record.time_ms)}
          </span>
        )}
        {record.score && (
          <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs text-purple-400">
            <Target className="h-3 w-3" /> {record.score.toLocaleString()} pts
          </span>
        )}
      </div>

      {/* Description */}
      {record.description && (
        <p className="px-4 pb-2 text-sm text-zinc-400">{record.description}</p>
      )}

      {/* Video */}
      {showVideo && embedUrl ? (
        <div className="mx-4 mb-3 aspect-video overflow-hidden rounded-lg">
          <iframe
            src={embedUrl}
            className="h-full w-full"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>
      ) : (
        <button
          onClick={() => setShowVideo(true)}
          className="mx-4 mb-3 flex w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 py-6 text-sm text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
        >
          <Play className="h-4 w-4" />
          {embedUrl ? "Carregar vídeo" : "Ver vídeo externo"}
        </button>
      )}
      {!embedUrl && showVideo && (
        <a
          href={record.video_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mx-4 mb-3 flex items-center gap-1 text-sm text-amber-400 hover:underline"
        >
          <ExternalLink className="h-3 w-3" /> Abrir vídeo
        </a>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 border-t border-zinc-800 px-4 py-2.5">
        <button
          onClick={handleLike}
          disabled={!userId}
          className={`flex items-center gap-1.5 text-sm transition ${
            liked ? "text-red-400" : "text-zinc-500 hover:text-red-400"
          } disabled:opacity-40`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
          {likesCount}
        </button>
        <Link
          href={`/record/${record.id}`}
          className="flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-blue-400"
        >
          <MessageCircle className="h-4 w-4" />
          {record.comments_count}
        </Link>
        {userId && userId !== record.user_id && (
          <button
            onClick={handleFlag}
            className="ml-auto flex items-center gap-1.5 text-sm text-zinc-600 transition hover:text-red-400"
          >
            <Flag className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  );
}
