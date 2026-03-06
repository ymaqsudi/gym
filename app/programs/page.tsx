import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase";
import ProgramsClient from "./ProgramsClient";

export default async function ProgramsPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: programs } = await supabase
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
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <ProgramsClient programs={programs ?? []} />;
}
