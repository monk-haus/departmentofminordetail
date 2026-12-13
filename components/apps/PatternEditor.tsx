import { projects } from "@/app/content";
import { defaultPattern, patternImage, presets } from "@/lib/pattern";
import { useRef } from "react";
import { useSystem } from "../system";

const inks = [{ name: "Black", color: "#000000" }, { name: "Mustard", color: "#e0a81c" }, ...projects.map(({ name, color }) => ({ name, color }))];

export function PatternEditor() {
  const { pattern, setPattern } = useSystem();
  const brush = useRef("1");

  const paint = (index: number, value: string) => {
    if (pattern.bits[index] !== value) setPattern({ ...pattern, bits: pattern.bits.slice(0, index) + value + pattern.bits.slice(index + 1) });
  };

  const flip = (index: number) => {
    brush.current = pattern.bits[index] === "1" ? "0" : "1";
    paint(index, brush.current);
  };

  return (
    <div className="document scroll pattern-editor">
      <p>Click the squares to draw your own desktop. It will be here when you come back.</p>
      <div className="pattern-work">
        <div className="pattern-grid" role="group" aria-label="Pattern squares" style={{ color: pattern.ink }}>
          {[...pattern.bits].map((bit, index) => (
            <button
              key={index}
              type="button"
              aria-pressed={bit === "1"}
              aria-label={`Row ${Math.floor(index / 8) + 1}, column ${(index % 8) + 1}`}
              onPointerDown={(event) => {
                event.currentTarget.releasePointerCapture(event.pointerId);
                flip(index);
              }}
              onPointerEnter={(event) => event.buttons === 1 && paint(index, brush.current)}
              onClick={(event) => event.detail === 0 && flip(index)}
            />
          ))}
        </div>
        <div className="pattern-side">
          <div className="presets" role="group" aria-label="Ready-made patterns">
            {presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                aria-label={preset.name}
                aria-pressed={preset.bits === pattern.bits}
                style={{ backgroundImage: patternImage({ ...pattern, bits: preset.bits }) }}
                onClick={() => setPattern({ ...pattern, bits: preset.bits })}
              />
            ))}
          </div>
          <div className="inks" role="group" aria-label="Colour">
            {inks.map((ink) => (
              <button
                key={ink.name}
                type="button"
                aria-label={ink.name}
                title={ink.name}
                aria-pressed={ink.color === pattern.ink}
                style={{ backgroundColor: ink.color }}
                onClick={() => setPattern({ ...pattern, ink: ink.color })}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="actions">
        <button type="button" className="button" onClick={() => setPattern(defaultPattern)}>
          Put it back
        </button>
      </div>
    </div>
  );
}
