/**
 * Shared utilities for FreshToHome-style cutting options, dynamic SMALL_FISH / BIG_FISH
 * portion breakdowns, per-cut images, gross vs net weight estimation, and over-weight tolerances.
 */

export function formatGrams(grams) {
  const value = Math.max(0, Math.round(Number(grams) || 0));
  if (value >= 1000) {
    const kg = value / 1000;
    return `${Number.isInteger(kg) ? kg : kg.toFixed(2).replace(/\.?0+$/, '')} kg`;
  }
  return `${value}g`;
}

export function parseBaseWeightGrams(weightStr) {
  const raw = String(weightStr || '').trim().toLowerCase();
  if (!raw) return 500;

  const kgMatch = raw.match(/(\d+(?:\.\d+)?)\s*kg/);
  if (kgMatch) {
    return Math.round(parseFloat(kgMatch[1]) * 1000);
  }

  const gMatch = raw.match(/(\d+(?:\.\d+)?)\s*g/);
  if (gMatch) {
    return Math.round(parseFloat(gMatch[1]));
  }

  return 500;
}

function parseRangeFromString(text) {
  const str = String(text || '').trim();
  if (!str) return null;

  const rangeMatch = str.match(/(\d+(?:\.\d+)?)\s*[-–to]+\s*(\d+(?:\.\d+)?)/i);
  if (rangeMatch) {
    const min = Math.max(1, parseFloat(rangeMatch[1]));
    const max = Math.max(min, parseFloat(rangeMatch[2]));
    return { min, max };
  }

  const singleMatch = str.match(/(\d+(?:\.\d+)?)/);
  if (singleMatch) {
    const val = Math.max(0.1, parseFloat(singleMatch[1]));
    return { min: val, max: val };
  }

  return null;
}

export function isFishLikeProduct(product) {
  const cat = String(product?.category || '').toLowerCase();
  const name = String(product?.name || '').toLowerCase();
  return (
    cat.includes('sea') ||
    cat.includes('fish') ||
    cat.includes('cut') ||
    cat.includes('combo') ||
    name.includes('fish') ||
    name.includes('biddy') ||
    name.includes('motha') ||
    name.includes('snapper') ||
    name.includes('seer') ||
    name.includes('prawn') ||
    name.includes('crab') ||
    (!cat.includes('poultry') && !cat.includes('mutton'))
  );
}

/**
 * Computes fish count coverage (SMALL_FISH count-based vs BIG_FISH whole-fish portion),
 * gross vs net weight, and over-weight tolerance range for ordered qty.
 */
export function getWeightAndFishSummary(product, qty = 1) {
  const safeQty = Math.max(1, Number(qty) || 1);
  const baseGrams = parseBaseWeightGrams(product?.weight || '500g');
  const orderedGrams = baseGrams * safeQty;
  const totalKgFactor = orderedGrams / 1000;

  const isFish = isFishLikeProduct(product);
  const unitNoun = isFish ? 'fish' : 'pieces';
  const cfg = product?.fishPortionConfig || product?.fish_portion_config;
  const portionType = cfg?.type || 'NONE';

  let perKgDisplay = '';
  let fishCoveredDisplay = '';
  let portionHeadline = '';
  let portionSubtext = '';

  if (portionType === 'SMALL_FISH' && cfg.minCountPerKg) {
    const minKg = Math.max(1, Number(cfg.minCountPerKg));
    const maxKg = Math.max(minKg, Number(cfg.maxCountPerKg || minKg));
    const coveredMin = Math.max(1, Math.round(minKg * totalKgFactor));
    const coveredMax = Math.max(coveredMin, Math.round(maxKg * totalKgFactor));

    perKgDisplay = minKg === maxKg ? `${minKg} pcs / kg` : `${minKg} – ${maxKg} pcs / kg`;
    fishCoveredDisplay =
      coveredMin === coveredMax ? `~${coveredMin} fish` : `${coveredMin} – ${coveredMax} fish`;
    portionHeadline = `${fishCoveredDisplay} covered`;
    portionSubtext = `Count-based small fish (${perKgDisplay})`;
  } else if (portionType === 'BIG_FISH' && cfg.avgWholeFishKg) {
    const avgKg = Math.max(0.1, Number(cfg.avgWholeFishKg));
    const wholeFraction = totalKgFactor / avgKg;
    const roundedFraction =
      wholeFraction >= 0.95 && wholeFraction <= 1.08
        ? '1 whole fish'
        : wholeFraction < 1
          ? `~${wholeFraction.toFixed(2).replace(/\.?0+$/, '')}× whole fish portion`
          : `~${wholeFraction.toFixed(1).replace(/\.0$/, '')} whole fish`;

    perKgDisplay = `Avg ${avgKg} kg / whole fish`;
    fishCoveredDisplay = roundedFraction;
    portionHeadline = `${roundedFraction} (from avg ${avgKg} kg fish)`;
    portionSubtext = `Big whole fish sliced/steaked to order`;
  } else {
    const parsedPieces = parseRangeFromString(product?.pieces_per_kg);
    const defaultPerKg = isFish ? { min: 4, max: 6 } : { min: 8, max: 12 };
    const perKgRange = parsedPieces || defaultPerKg;

    const coveredMin = Math.max(1, Math.round(perKgRange.min * totalKgFactor));
    const coveredMax = Math.max(coveredMin, Math.round(perKgRange.max * totalKgFactor));

    perKgDisplay =
      (product?.pieces_per_kg && product.pieces_per_kg.trim()) ||
      `${perKgRange.min} - ${perKgRange.max} ${unitNoun} / kg`;

    fishCoveredDisplay =
      coveredMin === coveredMax
        ? `~${coveredMin} ${unitNoun}`
        : `${coveredMin} – ${coveredMax} ${unitNoun}`;
    portionHeadline = `${fishCoveredDisplay} covered`;
    portionSubtext = `Standard ratio: ${perKgDisplay}`;
  }

  // Whole fish / steak pieces naturally pack slightly over-weight (+4% to +12%)
  const overMinGrams = Math.round(orderedGrams * 1.04);
  const overMaxGrams = Math.round(orderedGrams * 1.12);
  const overWeightRange = `${formatGrams(overMinGrams)} – ${formatGrams(overMaxGrams)}`;

  const baseGrossGrams = parseBaseWeightGrams(product?.gross_weight || '');
  const singleGrossGrams = product?.gross_weight ? baseGrossGrams : Math.round(baseGrams * 1.28);
  const totalGrossGrams = singleGrossGrams * safeQty;

  const wastageDisplay =
    (product?.minimum_wastage && product.minimum_wastage.trim()) ||
    '15% – 20% natural cleaning trim';

  const offerNum = Number(product?.offer_price || 0);
  const pricePerGram = baseGrams > 0 && offerNum > 0 ? (offerNum / baseGrams).toFixed(2) : null;

  return {
    qty: safeQty,
    isFish,
    unitNoun,
    portionType,
    baseGrams,
    orderedGrams,
    orderedLabel: formatGrams(orderedGrams),
    perKgDisplay,
    fishCoveredDisplay,
    portionHeadline,
    portionSubtext,
    overWeightRange,
    overMinGrams,
    overMaxGrams,
    grossSingleLabel: product?.gross_weight?.trim() || formatGrams(singleGrossGrams),
    grossTotalLabel: formatGrams(totalGrossGrams),
    wastageDisplay,
    pricePerGram,
    hasOverWeightNotice: safeQty >= 1,
    isMultiPackOverWeight: safeQty > 1,
  };
}

const CUT_META = {
  'Curry Cut': {
    badge: 'Popular Cut',
    detail: 'Even bone-in curry portions; may include head/collar pieces',
    wastageNote: '15% – 20% trim',
  },
  'Whole Cleaned': {
    badge: 'Descaled & Gutted',
    detail: 'Whole cleaned fish ready for stuffing, grill, or whole fry',
    wastageNote: '12% – 18% viscera trim',
  },
  'Cube Cut': {
    badge: 'Fry / Gravy Ready',
    detail: 'Uniform bite-sized cubes ideal for masala fry & rich curries',
    wastageNote: '18% – 22% trim',
  },
  'Steaks': {
    badge: 'Pan-Sear Cut',
    detail: 'Firm center-bone steaks sliced to uniform thickness',
    wastageNote: '15% – 20% trim',
  },
  'Steaks / Slices': {
    badge: 'Pan-Sear Cut',
    detail: 'Firm center-bone steaks sliced to uniform thickness',
    wastageNote: '15% – 20% trim',
  },
  'Boneless Fillet': {
    badge: 'Zero Bone',
    detail: 'Hand-trimmed boneless fillet strips ready for grilling & pan fry',
    wastageNote: '28% – 35% bone/skin trim',
  },
  'Skinless Fillet': {
    badge: 'Skinless & Boneless',
    detail: 'Clean skinless fillets with zero pin-bones',
    wastageNote: '30% – 38% bone/skin trim',
  },
  'Finger Cut': {
    badge: 'Crispy Strips',
    detail: 'Uniform boneless fingers for crumbs, batter fry & tawa roast',
    wastageNote: '25% – 32% trim',
  },
  whole: {
    badge: 'Whole Fish',
    detail: 'Cleaned whole catch delivered on ice',
    wastageNote: '12% – 18% trim',
  },
};

export function buildProductCutOptions(product) {
  const dbCuts =
    Array.isArray(product?.cut_types) && product.cut_types.length > 0
      ? product.cut_types
      : getFallbackCutsForCategory(product?.category);

  const images = Array.isArray(product?.image) && product.image.length > 0 ? product.image : [];
  const adminCutImages = product?.cutImages || product?.cut_images || {};
  const netBase = product?.weight?.trim() || '500g';
  const grossBase =
    product?.gross_weight?.trim() || formatGrams(Math.round(parseBaseWeightGrams(netBase) * 1.28));

  return dbCuts.map((cutName, idx) => {
    const cleanName = String(cutName || '').trim();
    const meta = CUT_META[cleanName] || {
      badge: 'Fresh Cut',
      detail: `Freshly prepared ${cleanName.toLowerCase()} cut to order after cleaning`,
      wastageNote: product?.minimum_wastage?.trim() || '15% – 20% trim',
    };

    // Prioritize Admin-uploaded cut image for this exact cut name!
    const customThumb = adminCutImages?.[cleanName];
    const thumb = customThumb || (images.length > 0 ? images[idx % images.length] : '');

    return {
      name: cleanName,
      badge: meta.badge,
      detail: meta.detail,
      grossLabel: grossBase,
      netLabel: netBase,
      wastageLabel: product?.minimum_wastage?.trim() || meta.wastageNote,
      image: thumb,
      hasCustomCutImage: Boolean(customThumb),
    };
  });
}

function getFallbackCutsForCategory(category) {
  const cat = String(category || '').toLowerCase();
  if (cat.includes('poultry')) {
    return ['Curry Cut', 'Cube Cut', 'Boneless Fillet'];
  }
  if (cat.includes('mutton')) {
    return ['Curry Cut', 'Cube Cut', 'Boneless Fillet'];
  }
  return ['Whole Cleaned', 'Curry Cut', 'Cube Cut', 'Boneless Fillet'];
}

export function getSavedCutsMap() {
  try {
    return JSON.parse(localStorage.getItem('nr_selected_cuts') || '{}');
  } catch {
    return {};
  }
}

export function saveSelectedCutForProduct(productId, cutName) {
  try {
    const saved = getSavedCutsMap();
    saved[productId] = cutName;
    localStorage.setItem('nr_selected_cuts', JSON.stringify(saved));
  } catch {
    // Ignore localStorage quota/privacy errors
  }
}
