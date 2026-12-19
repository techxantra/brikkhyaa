"use client";

import { useEffect } from "react";
import { discover, type DiscoveryKind } from "@/lib/discovery";

/** Records a discovery when the page it sits on is visited. Renders nothing. */
export function MarkDiscovered({ kind, id }: { kind: DiscoveryKind; id: string }) {
  useEffect(() => {
    discover(kind, id);
  }, [kind, id]);
  return null;
}
