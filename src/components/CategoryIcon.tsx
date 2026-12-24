"use client";

import React from "react";
import {
  Activity,
  Dumbbell,
  Flower2,
  Footprints,
  Music,
  Sparkles,
} from "lucide-react";
import type { MoveCategory } from "@/types";

export function CategoryIcon({
  category,
  className = "w-4 h-4",
}: {
  category: MoveCategory;
  className?: string;
}) {
  switch (category) {
    case "walk":
      return <Footprints className={className} />;
    case "yoga":
      return <Flower2 className={className} />;
    case "stretch":
      return <Sparkles className={className} />;
    case "bodyweight":
      return <Activity className={className} />;
    case "gym":
      return <Dumbbell className={className} />;
    case "play":
      return <Music className={className} />;
  }
}
