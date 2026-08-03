export function formatGs(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat("es-PY", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    useGrouping: true
  })
    .format(rounded)
    .replace(/,/g, ".");

  return `Gs ${formatted}`;
}
