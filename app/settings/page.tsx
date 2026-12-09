import { redirect } from "next/navigation";

import { ProfileForm } from "@/app/settings/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims) redirect("/auth/login?next=/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", claims.claims.sub)
    .single();

  return (
    <main className="mx-auto w-full max-w-sm p-6">
      <ProfileForm
        email={profile?.email ?? ""}
        displayName={profile?.display_name ?? ""}
      />
    </main>
  );
}
