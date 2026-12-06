type Props = { text: string; className?: string };

export function FillText({ text, className }: Props) {
  const words = text.split(/\s+/);

  return (
    <p className={className ? `fill ${className}` : "fill"} style={{ "--words": words.length } as React.CSSProperties}>
      {words.map((word, index) => (
        <span key={index} className="fill-word" style={{ "--i": index } as React.CSSProperties}>
          {word}
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
