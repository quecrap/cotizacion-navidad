const MENUS = {
  clasico: {
    id: "clasico",
    shortName: "Menú 1 | Clásico",
    subtitle: "MENÚ 1 | CLÁSICO",
    basePriceWithBrindis: 550,
    proteins: () => [
      "Pavo horneado",
      "Jamón navideño glaseado",
      "Pierna de cerdo adobada",
    ],
    sides: [
      "Puré de papa cremoso",
      "Ensalada fresca de temporada",
      "Bollos individuales",
    ],
    detail: () => "",
  },
  tradicional: {
    id: "tradicional",
    shortName: "Menú 2 | Tradicional",
    subtitle: "MENÚ 2 | TRADICIONAL",
    basePriceWithBrindis: 550,
    proteins: () => [
      "Pavo horneado",
      "Jamón navideño glaseado",
      "Pierna de cerdo adobada",
    ],
    sides: [
      "Frijoles puercos",
      "Ensalada de pasta",
      "Bollos individuales",
    ],
    detail: () => "",
  },
  pozole: {
    id: "pozole",
    shortName: "Menú 3 | Especial con Pozole",
    subtitle: "MENÚ 3 | ESPECIAL CON POZOLE",
    basePriceWithBrindis: 600,
    proteins: (pax) => {
      const turkeys = Math.max(1, Math.round((2 * pax) / 40));
      const hams = Math.max(1, Math.round((2 * pax) / 40));
      return [
        `${turkeys} ${turkeys === 1 ? "pavo horneado" : "pavos horneados"}`,
        `${hams} ${hams === 1 ? "jamón navideño glaseado" : "jamones navideños glaseados"}`,
        "Pozole de cerdo",
      ];
    },
    sides: [
      "Frijoles puercos",
      "Ensalada de pasta",
    ],
    detail: (pax) => {
      const meatKg = formatKg((9 * pax) / 40);
      const cornKg = formatKg((4 * pax) / 40);
      return `<strong>DETALLE:</strong> Pozole con ${meatKg} kg de carne de cerdo, ${cornKg} kg de maíz y caldo.`;
    },
  },
  ligero: {
    id: "ligero",
    shortName: "Menú 4 | Clásico Ligero",
    subtitle: "MENÚ 4 | CLÁSICO LIGERO (2 PROTEÍNAS)",
    basePriceWithBrindis: 500,
    proteins: () => [
      "Pavo horneado",
      "Jamón navideño glaseado",
    ],
    sides: [
      "Puré de papa cremoso",
      "Ensalada fresca de temporada",
      "Bollos individuales",
    ],
    detail: () => "",
  },
};

const PRICES = {
  drinkAdjustments: {
    brindis: 0,
    agua: -50,
    none: -60,
  },
  extraBottle: 300,
  extraTurkey: 1450,
  extraHam: 1650,
  ivaRate: 0.16,
};

const state = {
  menu: "clasico",
  pax: 40,
  drinkMode: "brindis", // "brindis" | "agua" | "none"
  brindisType: "Vino espumoso",
  aguaFlavor: "Jamaica",
  extraBottles: 0,
  extraTurkeys: 0,
  extraHams: 0,
  disposablesIncluded: true,
  includeIva: false,
  clientName: "",
  eventDate: "",
};

function formatKg(val) {
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatMXN(amount) {
  return "$" + Math.round(amount).toLocaleString("es-MX") + " MXN";
}

function formatNum(amount) {
  return "$" + Math.round(amount).toLocaleString("es-MX");
}

function getSuggestedBottles(pax) {
  return Math.ceil(pax / 6) + (pax >= 30 ? 1 : 0);
}

function getAguaLiters(pax) {
  return Math.ceil(pax * 0.5);
}

function getStaffCount(pax) {
  if (pax <= 29) return 2;
  if (pax <= 55) return 3;
  if (pax <= 85) return 4;
  if (pax <= 120) return 5;
  return 6;
}

function clampPax(value) {
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return 40;
  return Math.min(150, Math.max(20, n));
}

function computeTotals() {
  const menuObj = MENUS[state.menu];
  const pricePerPax = menuObj.basePriceWithBrindis + PRICES.drinkAdjustments[state.drinkMode];

  const menuSubtotal = pricePerPax * state.pax;
  const extrasBottlesCost = state.extraBottles * PRICES.extraBottle;
  const extrasTurkeysCost = state.extraTurkeys * PRICES.extraTurkey;
  const extrasHamsCost = state.extraHams * PRICES.extraHam;
  const extrasTotal = extrasBottlesCost + extrasTurkeysCost + extrasHamsCost;

  const subtotal = menuSubtotal + extrasTotal;
  const iva = state.includeIva ? Math.round(subtotal * PRICES.ivaRate) : 0;
  const grandTotal = subtotal + iva;
  const deposit = Math.round(grandTotal * 0.5);
  const balance = grandTotal - deposit;
  const effectivePerPax = Math.round(grandTotal / state.pax);

  return {
    menuObj,
    pricePerPax,
    menuSubtotal,
    extrasBottlesCost,
    extrasTurkeysCost,
    extrasHamsCost,
    extrasTotal,
    subtotal,
    iva,
    grandTotal,
    deposit,
    balance,
    effectivePerPax,
    suggestedBottles: getSuggestedBottles(state.pax),
    aguaLiters: getAguaLiters(state.pax),
    staffCount: getStaffCount(state.pax),
  };
}

function updateMenuOptionPrices() {
  const delta = PRICES.drinkAdjustments[state.drinkMode];
  Object.keys(MENUS).forEach((key) => {
    const el = document.querySelector(`[data-menu-price="${key}"]`);
    if (!el) return;
    const p = MENUS[key].basePriceWithBrindis + delta;
    el.innerHTML = `$${p} <small>/pax</small>`;
  });
}

function render() {
  const calc = computeTotals();
  updateMenuOptionPrices();

  // Sync left controls
  document.getElementById("paxInput").value = state.pax;
  document.getElementById("paxSlider").value = state.pax;
  document.querySelectorAll(".chip").forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.pax) === state.pax);
  });

  const hintEl = document.getElementById("brindisHint");
  const brindisWrap = document.getElementById("brindisTypeWrap");
  const aguaWrap = document.getElementById("aguaTypeWrap");

  if (state.drinkMode === "brindis") {
    hintEl.textContent = `Incluye ${calc.suggestedBottles} botellas de 750 ml listas para servir`;
    brindisWrap.hidden = false;
    aguaWrap.hidden = true;
  } else if (state.drinkMode === "agua") {
    hintEl.textContent = `Incluye ${calc.aguaLiters} L de agua fresca de ${state.aguaFlavor.toLowerCase()} (vasos y hielo) en lugar de sidra`;
    brindisWrap.hidden = true;
    aguaWrap.hidden = false;
  } else {
    hintEl.textContent = "Sin bebida incluida (-$60/pax aplicado sobre menú con brindis)";
    brindisWrap.hidden = true;
    aguaWrap.hidden = true;
  }

  document.getElementById("extraBottlesVal").textContent = state.extraBottles;
  document.getElementById("extraTurkeysVal").textContent = state.extraTurkeys;
  document.getElementById("extraHamsVal").textContent = state.extraHams;

  document.getElementById("disposablesHint").textContent = state.disposablesIncluded
    ? "Platos, cubiertos y servilletas sin costo extra"
    : "El cliente proporcionará su propia vajilla";

  // Sync formal quote sheet
  document.getElementById("sheetMenuTitle").textContent = calc.menuObj.subtitle;
  document.getElementById("sheetPaxValue").textContent = `${state.pax} PERSONAS`;

  const clientMetaEl = document.getElementById("sheetClientMeta");
  const metaParts = [];
  if (state.clientName.trim()) metaParts.push(`Preparado para: ${state.clientName.trim()}`);
  if (state.eventDate.trim()) metaParts.push(`Fecha: ${state.eventDate.trim()}`);
  if (metaParts.length > 0) {
    clientMetaEl.textContent = metaParts.join("  •  ");
    clientMetaEl.hidden = false;
  } else {
    clientMetaEl.hidden = true;
  }

  // Proteins list
  const proteins = [...calc.menuObj.proteins(state.pax)];
  if (state.extraTurkeys > 0) {
    proteins.push(`${state.extraTurkeys} ${state.extraTurkeys === 1 ? "pavo horneado adicional" : "pavos horneados adicionales"}`);
  }
  if (state.extraHams > 0) {
    proteins.push(`${state.extraHams} ${state.extraHams === 1 ? "jamón navideño adicional" : "jamones navideños adicionales"}`);
  }
  document.getElementById("sheetProteins").innerHTML = proteins.map((item) => `<li>${item}</li>`).join("");

  // Sides & Drink list
  const sides = [...calc.menuObj.sides];
  const sidesTitleEl = document.getElementById("sheetSidesTitle");
  if (state.drinkMode === "brindis") {
    sidesTitleEl.textContent = "Guarniciones y brindis";
    sides.push(
      `<strong>Brindis navideño incluido</strong> <em>(${state.brindisType.toLowerCase()}, ${calc.suggestedBottles} botellas 750 ml)</em>`
    );
  } else if (state.drinkMode === "agua") {
    sidesTitleEl.textContent = "Guarniciones y bebida";
    sides.push(
      `<strong>Agua fresca de sabor incluida</strong> <em>(${state.aguaFlavor.toLowerCase()}, ${calc.aguaLiters} L en lugar de sidra)</em>`
    );
  } else {
    sidesTitleEl.textContent = "Guarniciones";
  }
  if (state.extraBottles > 0) {
    sides.push(
      `${state.extraBottles} ${state.extraBottles === 1 ? "botella adicional extra" : "botellas adicionales extra"} (750 ml)`
    );
  }
  document.getElementById("sheetSides").innerHTML = sides.map((item) => `<li>${item}</li>`).join("");

  // Detail line (Menú 3)
  const detailText = calc.menuObj.detail(state.pax);
  const detailEl = document.getElementById("sheetDetail");
  if (detailText) {
    detailEl.innerHTML = detailText;
    detailEl.hidden = false;
  } else {
    detailEl.hidden = true;
  }

  // Service includes
  const includes = [
    "Preparación y elaboración de alimentos.",
    "Traslado de alimentos al evento.",
    `${calc.staffCount} personas para montaje, servicio de buffet y desmontaje.`,
  ];
  if (state.drinkMode === "brindis") {
    includes.push(
      `Brindis navideño incluido para ${state.pax} invitados (${calc.suggestedBottles} botellas de ${state.brindisType.toLowerCase()} listas para servir).`
    );
  } else if (state.drinkMode === "agua") {
    includes.push(
      `Agua fresca de ${state.aguaFlavor.toLowerCase()} lista para servir (${calc.aguaLiters} L, vasos y hielo).`
    );
  }
  includes.push(
    state.disposablesIncluded
      ? "Desechables incluidos en caso de requerirse."
      : "Servicio contemplado para utilizar la vajilla del cliente."
  );
  document.getElementById("sheetIncludes").innerHTML = includes.map((item) => `<li>${item}</li>`).join("");

  // Breakdown block (shown if extras or IVA active)
  const extrasBlockEl = document.getElementById("sheetExtrasBlock");
  const breakdownEl = document.getElementById("sheetBreakdown");
  if (calc.extrasTotal > 0 || state.includeIva) {
    const rows = [
      `<div class="breakdown-row"><span>Menú base (${state.pax} personas × ${formatNum(calc.pricePerPax)})</span><strong>${formatMXN(calc.menuSubtotal)}</strong></div>`,
    ];
    if (state.extraBottles > 0) {
      rows.push(`<div class="breakdown-row"><span>Botellas adicionales (${state.extraBottles} × $300)</span><strong>${formatMXN(calc.extrasBottlesCost)}</strong></div>`);
    }
    if (state.extraTurkeys > 0) {
      rows.push(`<div class="breakdown-row"><span>Pavo horneado adicional (${state.extraTurkeys} × $1,450)</span><strong>${formatMXN(calc.extrasTurkeysCost)}</strong></div>`);
    }
    if (state.extraHams > 0) {
      rows.push(`<div class="breakdown-row"><span>Jamón navideño adicional (${state.extraHams} × $1,650)</span><strong>${formatMXN(calc.extrasHamsCost)}</strong></div>`);
    }
    if (state.includeIva) {
      rows.push(`<div class="breakdown-row"><span>Subtotal</span><strong>${formatMXN(calc.subtotal)}</strong></div>`);
      rows.push(`<div class="breakdown-row"><span>IVA (16%)</span><strong>${formatMXN(calc.iva)}</strong></div>`);
    }
    breakdownEl.innerHTML = rows.join("");
    extrasBlockEl.hidden = false;
  } else {
    extrasBlockEl.hidden = true;
  }

  // Banner totals
  document.getElementById("sheetTotalPrice").textContent = formatMXN(calc.grandTotal);
  const subText =
    calc.extrasTotal > 0 || state.includeIva
      ? `${formatNum(calc.effectivePerPax)} MXN promedio por persona • ${state.pax} personas`
      : `${formatNum(calc.pricePerPax)} MXN por persona • ${state.pax} personas`;
  document.getElementById("sheetTotalSub").textContent = subText;

  const ivaBannerEl = document.getElementById("sheetTotalIva");
  if (state.includeIva) {
    ivaBannerEl.textContent = `Incluye IVA 16% (${formatMXN(calc.iva)}) • Subtotal ${formatMXN(calc.subtotal)}`;
    ivaBannerEl.hidden = false;
  } else {
    ivaBannerEl.hidden = true;
  }

  // Conditions
  const conditions = [
    `Anticipo del 50% (${formatMXN(calc.deposit)}) para apartar y asegurar la fecha.`,
    `El 50% restante (${formatMXN(calc.balance)}) deberá liquidarse antes del evento.`,
    state.includeIva
      ? "Se emite factura fiscal por el servicio contratado (IVA del 16% ya incluido en el total)."
      : "Se emite factura fiscal por el servicio contratado (precios más IVA en caso de requerir factura).",
    "No incluye renta de vajilla, cubiertos, cristalería ni mantelería.",
    state.disposablesIncluded
      ? "Se incluyen desechables si se requieren."
      : "El cliente proporcionará vajilla y cubiertos para el servicio.",
  ];
  document.getElementById("sheetConditions").innerHTML = conditions.map((item) => `<li>${item}</li>`).join("");

  // Mobile sticky bar
  document.getElementById("mobileBarMeta").textContent = `${state.pax} personas • ${calc.menuObj.shortName}`;
  document.getElementById("mobileBarTotal").textContent = formatMXN(calc.grandTotal);
}

function buildWhatsAppText() {
  const calc = computeTotals();
  const lines = [
    `*COTIZACIÓN CENA NAVIDEÑA*`,
    `• *Menú:* ${calc.menuObj.shortName}`,
    `• *Invitados:* ${state.pax} personas`,
  ];
  if (state.clientName.trim()) lines.push(`• *Cliente:* ${state.clientName.trim()}`);
  if (state.eventDate.trim()) lines.push(`• *Fecha tentativa:* ${state.eventDate.trim()}`);
  if (state.drinkMode === "brindis") {
    lines.push(`• *Brindis:* Incluido (${calc.suggestedBottles} botellas de ${state.brindisType.toLowerCase()})`);
  } else if (state.drinkMode === "agua") {
    lines.push(`• *Bebida:* Agua fresca de ${state.aguaFlavor.toLowerCase()} (${calc.aguaLiters} L en lugar de sidra)`);
  } else {
    lines.push(`• *Bebida:* Sin bebida incluida`);
  }
  if (state.extraBottles > 0) lines.push(`• *Botellas extra:* ${state.extraBottles}`);
  if (state.extraTurkeys > 0) lines.push(`• *Pavo adicional:* ${state.extraTurkeys}`);
  if (state.extraHams > 0) lines.push(`• *Jamón adicional:* ${state.extraHams}`);
  lines.push(`• *Personal de servicio:* ${calc.staffCount} personas`);
  lines.push(`• *Desechables:* ${state.disposablesIncluded ? "Incluidos si se requieren" : "Vajilla propia del cliente"}`);
  lines.push("");
  if (state.includeIva) {
    lines.push(`*Subtotal:* ${formatMXN(calc.subtotal)}`);
    lines.push(`*IVA (16%):* ${formatMXN(calc.iva)}`);
  }
  lines.push(`*INVERSIÓN TOTAL:* ${formatMXN(calc.grandTotal)} (${formatNum(calc.effectivePerPax)}/persona)`);
  lines.push(`*Anticipo 50%:* ${formatMXN(calc.deposit)}`);
  if (!state.includeIva) {
    lines.push(`_(Precios más IVA en caso de requerir factura)_`);
  }
  return lines.join("\n");
}

function bindEvents() {
  document.querySelectorAll(".menu-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.menu = btn.dataset.menu;
      document.querySelectorAll(".menu-option").forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-checked", String(isActive));
      });
      render();
    });
  });

  document.getElementById("paxMinus").addEventListener("click", () => {
    state.pax = clampPax(state.pax - 1);
    render();
  });

  document.getElementById("paxPlus").addEventListener("click", () => {
    state.pax = clampPax(state.pax + 1);
    render();
  });

  document.getElementById("paxSlider").addEventListener("input", (e) => {
    state.pax = clampPax(e.target.value);
    render();
  });

  document.getElementById("paxInput").addEventListener("change", (e) => {
    state.pax = clampPax(e.target.value);
    render();
  });

  document.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pax = clampPax(btn.dataset.pax);
      render();
    });
  });

  document.querySelectorAll(".drink-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.drinkMode = btn.dataset.drinkMode;
      document.querySelectorAll(".drink-mode-btn").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  document.querySelectorAll(".brindis-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.brindisType = btn.dataset.brindis;
      document.querySelectorAll(".brindis-pill").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  document.querySelectorAll(".agua-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.aguaFlavor = btn.dataset.agua;
      document.querySelectorAll(".agua-pill").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  document.querySelectorAll(".btn-step-sm").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.extra;
      const delta = Number(btn.dataset.delta);
      const max = key === "extraBottles" ? 20 : 10;
      state[key] = Math.min(max, Math.max(0, state[key] + delta));
      render();
    });
  });

  document.getElementById("disposablesToggle").addEventListener("change", (e) => {
    state.disposablesIncluded = e.target.checked;
    render();
  });

  document.getElementById("ivaToggle").addEventListener("change", (e) => {
    state.includeIva = e.target.checked;
    render();
  });

  document.getElementById("clientNameInput").addEventListener("input", (e) => {
    state.clientName = e.target.value;
    render();
  });

  document.getElementById("eventDateInput").addEventListener("input", (e) => {
    state.eventDate = e.target.value;
    render();
  });

  document.getElementById("copyBtn").addEventListener("click", async () => {
    const btn = document.getElementById("copyBtn");
    const text = buildWhatsAppText();
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = "¡Copiado!";
      setTimeout(() => {
        btn.textContent = "Copiar resumen";
      }, 2000);
    } catch {
      window.prompt("Copia el resumen de tu cotización:", text);
    }
  });

  document.getElementById("whatsappOpenBtn").addEventListener("click", () => {
    const url = "https://wa.me/?text=" + encodeURIComponent(buildWhatsAppText());
    window.open(url, "_blank", "noopener,noreferrer");
  });

  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });
}

bindEvents();
render();
