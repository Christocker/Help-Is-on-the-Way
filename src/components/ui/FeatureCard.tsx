import { GlassIcon } from "@/components/ui/Icon";
import type { ContentItem } from "@/lib/content";

export function FeatureCard({ icon, tone, title, description }: ContentItem) {
  return (
    <div className="glass reveal p-6">
      <GlassIcon name={icon} tone={tone} className="!size-12" />
      <h3 className="mt-4 text-xl font-bold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-[15px] leading-relaxed text-muted text-pretty">{description}</p>
    </div>
  );
}
