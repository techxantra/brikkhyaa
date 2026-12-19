"use client";

import { EcoTree } from "@/components/ecosystem/EcoTree";
import { TreeLink } from "@/components/ecosystem/Hotspot";
import type { CapabilityId } from "@/content/ecosystem";
import { services } from "@/content/services";
import { cn } from "@/lib/cn";
import { useDiscovery } from "@/lib/discovery";
import { crops, leafFor } from "@/lib/tree";

const crop = crops.canopy;

/** Where this service grows: the canopy with its branch and leaf lit. */
export function BriefingTree({ slug, capability, className }: { slug: string; capability: CapabilityId; className?: string }) {
  const d = useDiscovery();
  return (
    <div className={cn("relative mx-auto w-full", className)} style={{ aspectRatio: `${crop.w} / ${crop.h}` }}>
      <EcoTree
        crop={crop}
        tone="light"
        activeBranch={capability}
        activeLeaf={slug}
        discovered={d.service}
        outlineUndiscovered
        life
        className="absolute inset-0 size-full"
      />
      {services
        .filter((s) => s.capability === capability && s.slug !== slug)
        .map((s) => {
          const geo = leafFor(s.slug);
          if (!geo) return null;
          return (
            <TreeLink
              key={s.slug}
              at={{ x: geo.leaf.cx, y: geo.leaf.cy }}
              crop={crop}
              href={`/services/${s.slug}`}
              label={s.title}
              tone="light"
              size="sm"
              side={geo.branch.index < 3 ? "left" : "right"}
            />
          );
        })}
    </div>
  );
}
