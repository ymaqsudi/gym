import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase";
import ProgramEditorClient from "./ProgramEditorClient";

export default async function ProgramEditorPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: program } = await supabase
    .from("programs")
    .select(
      `
      *,
      program_days (
        *,
        program_exercises (*)
      )
    `,
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!program) redirect("/programs");

  return <ProgramEditorClient program={program} />;
}
