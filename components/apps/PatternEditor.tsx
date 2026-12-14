import { projects } from "@/app/content";
import { defaultPattern, inkOn, patternImage, presets } from "@/lib/pattern";
import { play } from "@/lib/sound";
import { useRef } from "react";
import { useSystem } from "../system";

const colors = [{ name: "White", color: "#ffffff" }, { name: "Mustard", color: "#e0a81c" }, ...projects.map(({ name, color }) => ({ name, color }))];

export function PatternEditor() {
  const { pattern, setPattern } = useSystem();
  const brush = useRef("1");

  const paint = (index: number, value: string) => {
    if (pattern.bits[index] === value) return;
    play("square", Number(value));
    setPattern({ ...pattern, bits: pattern.bits.slice(0, index) + value + pattern.bits.slice(index + 1) });
  };

  const flip = (index: number) => {
    brush.current = pattern.bits[index] === "1" ? "0" : "1";
    paint(index, brush.current);
  };

  return (
    <div className="document scroll pattern-editor">
      <p>Pick a colour, then click the squares to draw your own desktop. It will be here when you come back.</p>
      <div className="pattern-work">
        <div className="pattern-grid" role="group" aria-label="Pattern squares" style={{ color: inkOn(pattern.color), backgroundColor: pattern.color }}>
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
                style={{ backgroundColor: pattern.color, backgroundImage: patternImage({ ...pattern, bits: preset.bits }) }}
                onClick={() => setPattern({ ...pattern, bits: preset.bits })}
              />
            ))}
          </div>
          <div className="colors" role="group" aria-label="Colour">
            {colors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-label={option.name}
                title={option.name}
                aria-pressed={option.color === pattern.color}
                style={{ backgroundColor: option.color }}
                onClick={() => setPattern({ ...pattern, color: option.color })}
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
