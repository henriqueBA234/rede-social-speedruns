import { createServerSupabase } from "@/lib/supabase-server";
import { Record as RecordType, Comment } from "@/lib/types";
import RecordDetailClient from "./RecordDetailClient";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function RecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: record } = await supabase
    .from("records")
    .select("*, profiles(*), games(*), categories(*)")
    .eq("id", id)
    .single();

  if (!record) notFound();

  const { data: comments } = await supabase
    .from("comments")
    .select("*, profiles(*)")
    .eq("record_id", id)
    .order("created_at", { ascending: true });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <RecordDetailClient
      record={record as RecordType}
      comments={(comments as Comment[]) || []}
      userId={user?.id}
    />
  );
}
