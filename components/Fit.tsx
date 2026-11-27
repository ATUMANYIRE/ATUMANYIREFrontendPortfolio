/** one word stretched to exactly the width it's given, at any screen size */
export default function Fit({ text, className, height = 232 }: { text: string; className: string; height?: number }) {
  return (
    <svg viewBox={`0 0 1000 ${height}`} aria-hidden className={className}>
      <text x="0" y={height - 10} textLength="1000" lengthAdjust="spacingAndGlyphs">
        {text}
      </text>
    </svg>
  );
}
