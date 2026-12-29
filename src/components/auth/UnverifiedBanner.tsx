import { ResendVerification } from "@/components/auth/ResendVerification";
import { GlassIcon } from "@/components/ui/Icon";

export function UnverifiedBanner({ email }: { email: string }) {
  return (
    <div className="glass mb-6 flex items-start gap-4 p-5">
      <GlassIcon name="mail" tone="amber" />
      <div className="min-w-0 flex-1">
        <h2 className="font-bold">Your email address has not been verified</h2>
        <p className="mt-1 text-[15px] text-muted">
          Verify it to unlock booking. There&apos;s no deadline, and nothing will be deleted.
        </p>
        <div className="mt-4 max-w-sm">
          <ResendVerification email={email} />
        </div>
      </div>
    </div>
  );
}
