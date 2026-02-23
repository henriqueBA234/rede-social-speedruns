import { createServerSupabase } from "@/lib/supabase-server";
import LeaderboardClient from "./LeaderboardClient";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const supabase = await createServerSupabase();

  const { data: games } = await supabase.from("games").select("*").order("name");

  return <LeaderboardClient games={games || []} />;
}
