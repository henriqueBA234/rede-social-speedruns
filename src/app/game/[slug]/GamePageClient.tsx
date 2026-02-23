"use client";

import { useState } from "react";
import { Game, Category, Record as RecordType } from "@/lib/types";
import RecordCard from "@/components/RecordCard";
import { Gamepad2 } from "lucide-react";
import Link from "next/link";

interface Props {
  game: Game;
  categories: Category[];
  records: RecordType[];
  userId?: string;
}

export default function GamePageClient({ game, categories, records, userId }: Props) {
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    filter === "all"
      ? records
      : records.filter((r) => r.category_id === filter);

  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <Gamepad2 className="h-6 w-6 text-amber-400" />
          <h1 className="text-2xl font-bold">{game.name}</h1>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-sm transition ${
              filter === "all"
                ? "bg-amber-500 font-medium text-black"
                : "border border-zinc-700 text-zinc-400 hover:bg-zinc-800"
            }`}
          >
            Todos
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                filter === c.id
                  ? "bg-amber-500 font-medium text-black"
                  : "border border-zinc-700 text-zinc-400 hover:bg-zinc-800"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-zinc-500">
          Nenhum recorde nesta categoria.{" "}
          {userId && (
            <Link href="/submit" className="text-amber-400 hover:underline">
              Seja o primeiro!
            </Link>
          )}
        </p>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <RecordCard key={r.id} record={r} userId={userId} />
          ))}
        </div>
      )}
    </div>
  );
}
