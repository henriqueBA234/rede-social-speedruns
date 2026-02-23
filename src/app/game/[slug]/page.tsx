import { createServerSupabase } from "@/lib/supabase-server";
import { Record as RecordType } from "@/lib/types";
import GamePageClient from "./GamePageClient";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createServerSupabase();

  const { data: game } = await supabase
    .from("games")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!game) notFound();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("game_id", game.id)
    .order("name");

  const { data: records } = await supabase
    .from("records")
    .select("*, profiles(*), games(*), categories(*)")
    .eq("game_id", game.id)
    .neq("status", "rejected")
    .order("created_at", { ascending: false })
    .limit(50);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <GamePageClient
      game={game}
      categories={categories || []}
      records={(records as RecordType[]) || []}
      userId={user?.id}
    />
  );
}
