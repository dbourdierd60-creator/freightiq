// Module E — Costeo. Pure arithmetic, no LLM involved: every number here
// comes directly from the figures the user enters, so nothing is "invented".

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function scenario(input, { costMultiplier, priceMultiplier }) {
  const precioVenta = num(input.precioVenta) * priceMultiplier;
  const costosDirectos =
    (num(input.precioCompra) +
      num(input.flete) +
      num(input.seguro) +
      num(input.aduanas) +
      num(input.impuestos) +
      num(input.instalacion) +
      num(input.capacitacion) +
      num(input.servicioTecnico) +
      num(input.garantia)) *
    costMultiplier;
  const comisiones = num(input.comisiones) * costMultiplier;
  const costosAdministrativos = num(input.costosAdministrativos) * costMultiplier;

  const costoTotal = costosDirectos + comisiones + costosAdministrativos;
  const margenBruto = precioVenta - costosDirectos;
  const margenNeto = precioVenta - costoTotal;
  const capitalRequerido = costosDirectos; // cash needed upfront before collecting payment

  return {
    precioVenta: round2(precioVenta),
    costosDirectos: round2(costosDirectos),
    comisiones: round2(comisiones),
    costosAdministrativos: round2(costosAdministrativos),
    costoTotal: round2(costoTotal),
    margenBruto: round2(margenBruto),
    margenBrutoPct: precioVenta > 0 ? round2((margenBruto / precioVenta) * 100) : null,
    margenNeto: round2(margenNeto),
    margenNetoPct: precioVenta > 0 ? round2((margenNeto / precioVenta) * 100) : null,
    capitalRequerido: round2(capitalRequerido),
    roi: capitalRequerido > 0 ? round2((margenNeto / capitalRequerido) * 100) : null,
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function computeCosting(input) {
  return {
    supuestos: {
      conservador: "Costos +15%, precio de venta -5% (imprevistos y negociación a la baja).",
      probable: "Costos y precio de venta tal como fueron ingresados.",
      optimista: "Costos -10% (eficiencias/volumen), precio de venta sin cambios.",
    },
    escenarios: {
      conservador: scenario(input, { costMultiplier: 1.15, priceMultiplier: 0.95 }),
      probable: scenario(input, { costMultiplier: 1, priceMultiplier: 1 }),
      optimista: scenario(input, { costMultiplier: 0.9, priceMultiplier: 1 }),
    },
  };
}
