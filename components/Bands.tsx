const WORDS = ["React", "Next.js", "TypeScript", "Three.js", "Tailwind CSS", "Motion"];

/** two tilted bands sliding in opposite directions. Decoration: the skills are listed further down. */
export default function Bands() {
  return (
    <div className="bands" aria-hidden>
      {[0, 1].map((row) => (
        <div key={row} className="band">
          <div>
            {[0, 1].map((copy) => (
              <span key={copy}>
                {WORDS.map((word) => (
                  <span key={word} className="display">
                    {word} <i>●</i>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
