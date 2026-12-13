import { useState } from "react";
import { loadPattern, patternImage } from "@/lib/pattern";

export function GlassEdge() {
  const [pattern] = useState(loadPattern);
  return (
    <div className="glass-edge" style={{ backgroundColor: pattern.color, backgroundImage: patternImage(pattern) }} aria-hidden="true">
      <div className="glass-menu" />
    </div>
  );
}
