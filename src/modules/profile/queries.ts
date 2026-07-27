import { createClient } from "@/lib/supabase/server";

export async function getSportProfile(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sport_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  return data;
}
