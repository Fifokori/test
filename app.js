const fields = {
  length: document.getElementById("length"),
  width: document.getElementById("width"),
  height: document.getElementById("height"),
  openings: document.getElementById("openings"),
  thickness: document.getElementById("thickness"),
  consumption: document.getElementById("consumption"),
  packWeight: document.getElementById("packWeight"),
  packCoverage: document.getElementById("packCoverage"),
  materialName: document.getElementById("materialName"),
  waste: document.getElementById("waste"),
  packPrice: document.getElementById("packPrice"),
  laborRate: document.getElementById("laborRate"),
  discount: document.getElementById("discount"),
};

const outputs = {
  totalArea: document.getElementById("total-area"),
  totalMaterial: document.getElementById("total-material"),
  totalPacks: document.getElementById("total-packs"),
  wallArea: document.getElementById("wall-area"),
  materialKg: document.getElementById("material-kg"),
  packCount: document.getElementById("pack-count"),
  wasteValue: document.getElementById("waste-value"),
  copySummary: document.getElementById("copy-summary"),
  copyStatus: document.getElementById("copy-status"),
  materialCost: document.getElementById("material-cost"),
  laborCost: document.getElementById("labor-cost"),
  totalCost: document.getElementById("total-cost"),
  materialName: document.getElementById("material-name"),
  discountLabel: document.getElementById("discount-label"),
};

const formatNumber = (value, decimals = 1) =>
  new Intl.NumberFormat("sk-SK", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

const formatCurrency = (value) =>
  new Intl.NumberFormat("sk-SK", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const clamp = (value, min = 0) => (Number.isFinite(value) ? Math.max(value, min) : min);

const calculate = () => {
  const length = clamp(parseFloat(fields.length.value));
  const width = clamp(parseFloat(fields.width.value));
  const height = clamp(parseFloat(fields.height.value));
  const openings = clamp(parseFloat(fields.openings.value));
  const thickness = clamp(parseFloat(fields.thickness.value));
  const consumption = clamp(parseFloat(fields.consumption.value));
  const packWeight = clamp(parseFloat(fields.packWeight.value));
  const packCoverage = clamp(parseFloat(fields.packCoverage.value));
  const materialName = fields.materialName.value.trim() || "Materiál";
  const waste = clamp(parseFloat(fields.waste.value));
  const packPrice = clamp(parseFloat(fields.packPrice.value));
  const laborRate = clamp(parseFloat(fields.laborRate.value));
  const discount = clamp(parseFloat(fields.discount.value));

  const wallArea = 2 * (length + width) * height;
  const openingLoss = openings * 1.6;
  const netArea = Math.max(wallArea - openingLoss, 0);
  const totalArea = netArea + length * width;

  const materialKg = totalArea * thickness * consumption;
  const wasteFactor = 1 + waste / 100;
  const totalMaterialKg = materialKg * wasteFactor;
  const totalMaterialArea = totalArea * wasteFactor;
  const packCount = Math.ceil(totalMaterialKg / packWeight);
  const packCoverageCount = Math.ceil(totalMaterialArea / packCoverage);
  const finalPacks = Math.max(packCount, packCoverageCount);
  const materialCost = finalPacks * packPrice;
  const laborCost = totalArea * laborRate;
  const subtotal = materialCost + laborCost;
  const discountFactor = Math.max(0, Math.min(discount, 30)) / 100;
  const totalCost = subtotal * (1 - discountFactor);

  outputs.totalArea.textContent = `${formatNumber(totalArea)} m²`;
  outputs.totalMaterial.textContent = `${formatNumber(totalMaterialArea)} m²`;
  outputs.totalPacks.textContent = `${finalPacks} ks`;
  outputs.wallArea.textContent = `${formatNumber(netArea)} m²`;
  outputs.materialKg.textContent = `${formatNumber(totalMaterialKg)} kg`;
  outputs.packCount.textContent = `${finalPacks} ks`;
  outputs.wasteValue.textContent = `${Math.round(waste)}%`;
  outputs.materialCost.textContent = formatCurrency(materialCost);
  outputs.laborCost.textContent = formatCurrency(laborCost);
  outputs.totalCost.textContent = formatCurrency(totalCost);
  outputs.materialName.textContent = materialName;
  outputs.discountLabel.textContent = `Zľava ${Math.round(discount)}%`;
};

const buildSummaryText = () => {
  return [
    `Celková plocha: ${outputs.totalArea.textContent}`,
    `Potrebné množstvo: ${outputs.totalMaterial.textContent}`,
    `Počet balení: ${outputs.totalPacks.textContent}`,
    `Materiál (${outputs.materialName.textContent}): ${outputs.materialCost.textContent}`,
    `Práca: ${outputs.laborCost.textContent}`,
    `Cena spolu: ${outputs.totalCost.textContent}`,
  ].join("\n");
};

const copySummary = async () => {
  try {
    await navigator.clipboard.writeText(buildSummaryText());
    outputs.copyStatus.textContent = "Výsledok je skopírovaný do schránky.";
  } catch (error) {
    outputs.copyStatus.textContent =
      "Nepodarilo sa skopírovať výsledok. Skús označiť text manuálne.";
  }
};

Object.values(fields).forEach((field) => {
  field.addEventListener("input", calculate);
});

outputs.copySummary.addEventListener("click", copySummary);

calculate();
