export const CurrencyFormatter = {
  formatPeso(centavos: number, includeSign = false): string {
    const absValue = Math.abs(centavos) / 100;
    const formattedNumber = absValue.toLocaleString('en-PH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const formatted = `₱${formattedNumber}`;
    if (centavos < 0) return `-${formatted}`;
    if (includeSign && centavos > 0) return `+${formatted}`;
    return formatted;
  },

  formatPesoCompact(centavos: number): string {
    const pesos = Math.abs(centavos) / 100;
    const prefix = centavos < 0 ? '-₱' : '₱';
    if (pesos >= 1_000_000) {
      return `${prefix}${(pesos / 1_000_000).toFixed(1)}M`;
    }
    if (pesos >= 1_000) {
      return `${prefix}${(pesos / 1_000).toFixed(1)}k`;
    }
    return `${prefix}${Math.round(pesos)}`;
  },

  parsePesoToCentavos(raw: string): number | null {
    const cleaned = raw.replace(/₱/g, '').replace(/,/g, '').trim();
    if (!cleaned) return null;
    const value = Number(cleaned);
    if (!Number.isFinite(value) || value < 0) return null;
    return Math.round(value * 100);
  },

  formatCentavosToInput(centavos: number): string {
    if (centavos % 100 === 0) {
      return String(Math.trunc(centavos / 100));
    }
    return (centavos / 100).toFixed(2);
  },
};
