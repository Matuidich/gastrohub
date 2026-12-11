const bolivianos = new Intl.NumberFormat("es-BO", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(value: number) {
  return "Bs " + bolivianos.format(value);
}

export const difficultyLabels = { Easy: "Fácil", Medium: "Media", Hard: "Difícil" };
