"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";

/** Photo that fills its positioned parent, with a tinted icon if it's missing or broken. */
export function CoverImage({
  src,
  sizes,
  icon = "heart",
  alt = "",
}: {
  src: string | null;
  sizes: string;
  icon?: IconName;
  alt?: string;
}) {
  const [failed, setFailed] = useState<string | null>(null);
  if (!src || failed === src) {
    return (
      <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200/60 text-primary/50">
        <Icon name={icon} className="size-1/3 max-w-12" />
      </span>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" onError={() => setFailed(src)} />;
}
