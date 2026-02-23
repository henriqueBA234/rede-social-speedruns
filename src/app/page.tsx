import { createServerSupabase } from "@/lib/supabase-server";
import { Record as RecordType } from "@/lib/types";
import FeedClient from "./FeedClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createServerSupabase();

  const { data: records } = await supabase
    .from("records")
    .select("*, profiles(*), games(*), categories(*)")
    .neq("status", "rejected")
    .order("created_at", { ascending: false })
    .limit(30);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Se user logado, buscar quais ele já curtiu
  let userLikes: string[] = [];
  if (user) {
    const { data } = await supabase
      .from("likes")
      .select("record_id")
      .eq("user_id", user.id);
    userLikes = (data || []).map((l) => l.record_id);
  }

  return (
    <FeedClient
      records={(records as RecordType[]) || []}
      userId={user?.id}
      userLikes={userLikes}
    />
  );
}
