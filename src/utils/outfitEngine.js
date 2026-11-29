export function recommendOutfits(products, preferences) {
  return products.map(product => {
    let score = 0
    const reasons = []
    if (preferences.occasion && product.occasions.includes(preferences.occasion)) { score += 4; reasons.push(`Suitable for ${preferences.occasion}`) }
    if (preferences.category && preferences.category !== 'All' && product.category === preferences.category) { score += 3; reasons.push(`Matches your ${preferences.category} preference`) }
    if (preferences.colour && preferences.colour !== 'Any' && product.colours.includes(preferences.colour)) { score += 3; reasons.push(`Available in ${preferences.colour}`) }
    if (preferences.size && preferences.size !== 'Any' && product.sizes.includes(preferences.size)) { score += 2; reasons.push(`Available in size ${preferences.size}`) }
    if (preferences.maxBudget && product.price <= Number(preferences.maxBudget)) { score += 2; reasons.push('Within your budget') } else if (preferences.maxBudget) { score -= 2 }
    return { ...product, score, reasons }
  }).filter(p => p.score > 0).sort((a,b) => b.score - a.score)
}
