export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`brand${light ? " brand-light" : ""}`}
      aria-label="Secureframe"
    >
      secureframe
    </span>
  );
}
