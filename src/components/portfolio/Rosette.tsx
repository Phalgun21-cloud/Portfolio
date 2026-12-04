/* Engraved rosette, the guilloche used on certificates and banknotes.
   Shared by the profile plate and the achievement seals. */
export function Rosette({ petals = 18, rx = 92, ry = 34 }: { petals?: number; rx?: number; ry?: number }) {
  return (
    <svg className="rosette" viewBox="0 0 200 200" aria-hidden="true">
      {Array.from({ length: petals }, (_, k) => <ellipse key={k} cx="100" cy="100" rx={rx} ry={ry} transform={`rotate(${(k * 180) / petals} 100 100)`} />)}
    </svg>
  );
}
