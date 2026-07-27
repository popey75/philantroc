import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSportProfile } from "@/modules/profile/queries";

export default async function RootPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/welcome");
  }

  const profile = await getSportProfile(user.id);
  redirect(profile ? "/dashboard" : "/onboarding");
}
