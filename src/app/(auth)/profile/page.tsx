import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/Feedback";
import { getSession } from "@/lib/session";
import { formatDate, getInitials } from "@/lib/utils";
import { ProfileForm } from "./ProfileForm";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { profile } = await getSession();
  if (!profile) throw new Error("Profile not found.");

  return (
    <div className="max-w-xl space-y-6">
      <PageHeader title="Profile" />
      <div className="stagger space-y-4">
        <div className="glass flex items-center gap-4 p-5">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#a678ff] to-[#6329b8] text-xl font-semibold text-white">
            {getInitials(profile.full_name)}
          </span>
          <div className="min-w-0">
            <p className="text-lg font-bold leading-snug">{profile.full_name}</p>
            <p className="text-[15px] text-muted">Member since {formatDate(profile.created_at)}</p>
          </div>
        </div>
        <div className="glass p-5 sm:p-6">
          <ProfileForm profile={profile} />
        </div>
      </div>
    </div>
  );
}
