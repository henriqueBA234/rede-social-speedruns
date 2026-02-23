"use client";

import { Record as RecordType } from "@/lib/types";
import RecordCard from "@/components/RecordCard";
import { Trophy } from "lucide-react";
import Link from "next/link";

interface Props {
  records: RecordType[];
  userId?: string;
  userLikes: string[];
}

export default function FeedClient({ records, userId, userLikes }: Props) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Trophy className="mb-4 h-16 w-16 text-zinc-700" />
        <h2 className="text-xl font-semibold text-zinc-300">Nenhum recorde ainda</h2>
        <p className="mt-2 text-sm text-zinc-500">
          Seja o primeiro a postar um recorde!
        </p>
        {userId ? (
          <Link
            href="/submit"
            className="mt-4 rounded-lg bg-amber-500 px-6 py-2 font-medium text-black transition hover:bg-amber-400"
          >
            Postar Recorde
          </Link>
        ) : (
          <Link
            href="/login"
            className="mt-4 rounded-lg bg-amber-500 px-6 py-2 font-medium text-black transition hover:bg-amber-400"
          >
            Entrar para postar
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Feed</h1>
        {userId && (
          <Link
            href="/submit"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-black transition hover:bg-amber-400"
          >
            + Novo Recorde
          </Link>
        )}
      </div>
      <div className="space-y-4">
        {records.map((record) => (
          <RecordCard key={record.id} record={record} userId={userId} />
        ))}
      </div>
    </div>
  );
}
