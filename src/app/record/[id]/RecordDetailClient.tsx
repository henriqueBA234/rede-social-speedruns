"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase";
import { Record as RecordType, Comment } from "@/lib/types";
import RecordCard from "@/components/RecordCard";
import { timeAgo } from "@/lib/utils";
import { Send, MessageCircle } from "lucide-react";

interface Props {
  record: RecordType;
  comments: Comment[];
  userId?: string;
}

export default function RecordDetailClient({ record, comments: initialComments, userId }: Props) {
  const supabase = createClient();
  const [comments, setComments] = useState(initialComments);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !body.trim()) return;
    setSending(true);

    const { data } = await supabase
      .from("comments")
      .insert({ user_id: userId, record_id: record.id, body: body.trim() })
      .select("*, profiles(*)")
      .single();

    if (data) {
      setComments((prev) => [...prev, data as Comment]);
      setBody("");
    }
    setSending(false);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <RecordCard record={record} userId={userId} showEmbed />

      {/* Comments section */}
      <div className="mt-6">
        <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold">
          <MessageCircle className="h-5 w-5 text-amber-400" />
          Comentários ({comments.length})
        </h3>

        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-xs font-bold text-black">
                  {c.profiles?.display_name?.[0]?.toUpperCase() || "?"}
                </div>
                <span className="text-sm font-medium text-zinc-200">
                  {c.profiles?.display_name || c.profiles?.username}
                </span>
                <span className="text-xs text-zinc-500">{timeAgo(c.created_at)}</span>
              </div>
              <p className="mt-1.5 pl-9 text-sm text-zinc-300">{c.body}</p>
            </div>
          ))}
        </div>

        {userId ? (
          <form onSubmit={handleComment} className="mt-4 flex gap-2">
            <input
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Escreva um comentário..."
              className="flex-1 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !body.trim()}
              className="rounded-lg bg-amber-500 px-4 text-black transition hover:bg-amber-400 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <p className="mt-4 text-center text-sm text-zinc-500">
            <a href="/login" className="text-amber-400 hover:underline">
              Entre
            </a>{" "}
            para comentar.
          </p>
        )}
      </div>
    </div>
  );
}
