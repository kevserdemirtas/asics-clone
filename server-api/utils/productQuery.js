export function normalizeText(value) {
  return String(value ?? '')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .trim()
}

export function getSingleQueryValue(value) {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0].trim()
  return ''
}

export function parseCsvQuery(value) {
  const raw = getSingleQueryValue(value)
  if (!raw) return []
  return raw
    .split(',')
    .map((item) => normalizeText(item))
    .filter(Boolean)
}

export function parseBooleanQuery(value) {
  const raw = getSingleQueryValue(value).toLowerCase()
  if (raw === 'true' || raw === '1') return true
  if (raw === 'false' || raw === '0') return false
  return undefined
}

export function parseNumberQuery(value) {
  const raw = getSingleQueryValue(value)
  if (!raw) return undefined
  const num = Number(raw)
  return Number.isFinite(num) ? num : undefined
}

export function parsePositiveInt(value, fallback, max) {
  const parsed = parseNumberQuery(value)
  if (parsed === undefined || parsed < 1) return fallback
  const floored = Math.floor(parsed)
  return max ? Math.min(floored, max) : floored
}

export function filterProducts(products, query) {
  const q = normalizeText(getSingleQueryValue(query.q))
  const categories = parseCsvQuery(query.category)
  const brands = parseCsvQuery(query.brand)
  const genders = parseCsvQuery(query.gender)
  const sizes = parseCsvQuery(query.size)
  const color = normalizeText(getSingleQueryValue(query.color))
  const surfaces = parseCsvQuery(query.surface)
  const pronations = parseCsvQuery(query.pronation)
  const tag = normalizeText(getSingleQueryValue(query.tag))

  const minPrice = parseNumberQuery(query.minPrice)
  const maxPrice = parseNumberQuery(query.maxPrice)
  const minRating = parseNumberQuery(query.minRating)

  const inStock = parseBooleanQuery(query.inStock)
  const onSale = parseBooleanQuery(query.onSale)
  const isNew = parseBooleanQuery(query.isNew)
  const isFeatured = parseBooleanQuery(query.isFeatured)
  const isBestSeller = parseBooleanQuery(query.isBestSeller)

  return products.filter((product) => {
    if (q) {
      const searchable = normalizeText(
        [
          product.name,
          product.subtitle,
          product.description,
          product.brandName,
          product.categoryName,
          product.sku,
          ...(product.tags ?? []),
          ...(product.specs?.technologies ?? []),
        ].join(' '),
      )
      if (!searchable.includes(q)) return false
    }

    if (categories.length > 0) {
      const catSlug = normalizeText(product.categorySlug)
      const catId = normalizeText(product.categoryId)
      if (!categories.includes(catSlug) && !categories.includes(catId)) return false
    }

    if (brands.length > 0) {
      const brandName = normalizeText(product.brandName).replace(/\s+/g, '-')
      const brandId = normalizeText(product.brandId)
      const brandRaw = normalizeText(product.brandName)
      if (!brands.includes(brandName) && !brands.includes(brandId) && !brands.includes(brandRaw)) {
        return false
      }
    }

    if (genders.length > 0 && !genders.includes(normalizeText(product.gender))) {
      return false
    }

    if (sizes.length > 0) {
      const productSizes = product.sizes.map((s) => normalizeText(s))
      if (!sizes.some((size) => productSizes.includes(size))) return false
    }

    if (color) {
      const hasColor = product.colors.some((c) => normalizeText(c.name).includes(color))
      if (!hasColor) return false
    }

    if (surfaces.length > 0 && !surfaces.includes(normalizeText(product.specs?.surface))) {
      return false
    }

    if (pronations.length > 0 && !pronations.includes(normalizeText(product.specs?.pronation))) {
      return false
    }

    if (tag) {
      const tags = (product.tags ?? []).map((t) => normalizeText(t))
      if (!tags.some((t) => t.includes(tag))) return false
    }

    if (minPrice !== undefined && product.price < minPrice) return false
    if (maxPrice !== undefined && product.price > maxPrice) return false
    if (minRating !== undefined && product.rating < minRating) return false

    if (inStock !== undefined && product.inStock !== inStock) return false
    if (onSale === true && product.discountPercent <= 0) return false
    if (onSale === false && product.discountPercent > 0) return false
    if (isNew !== undefined && product.isNew !== isNew) return false
    if (isFeatured !== undefined && product.isFeatured !== isFeatured) return false
    if (isBestSeller !== undefined && product.isBestSeller !== isBestSeller) return false

    return true
  })
}

export function sortProducts(products, sortOption) {
  const list = [...products]
  switch (normalizeText(sortOption)) {
    case 'price_asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price_desc':
      return list.sort((a, b) => b.price - a.price)
    case 'newest':
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    case 'rating_desc':
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'discount_desc':
      return list.sort((a, b) => b.discountPercent - a.discountPercent || a.price - b.price)
    case 'name_asc':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    case 'name_desc':
      return list.sort((a, b) => b.name.localeCompare(a.name, 'tr'))
    case 'featured':
    default:
      return list.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1
        if (a.isBestSeller !== b.isBestSeller) return a.isBestSeller ? -1 : 1
        return b.rating - a.rating || b.reviewCount - a.reviewCount
      })
  }
}

export function getRecommendedProducts(targetProduct, allProducts, limit = 6) {
  const scored = allProducts
    .filter((item) => item.id !== targetProduct.id)
    .map((candidate) => {
      let score = 0
      if (candidate.categoryId === targetProduct.categoryId) score += 50
      if (candidate.brandId === targetProduct.brandId) score += 20
      if (candidate.gender === targetProduct.gender) score += 12
      if (candidate.specs?.surface && candidate.specs.surface === targetProduct.specs?.surface) score += 10
      if (candidate.specs?.pronation && candidate.specs.pronation === targetProduct.specs?.pronation) score += 6

      const priceDiffRatio = Math.abs(candidate.price - targetProduct.price) / Math.max(targetProduct.price, 1)
      if (priceDiffRatio <= 0.25) score += 10
      else if (priceDiffRatio <= 0.5) score += 5

      if (candidate.inStock) score += 8
      if (candidate.isBestSeller) score += 4

      const targetTags = new Set(targetProduct.tags ?? [])
      for (const t of candidate.tags ?? []) {
        if (targetTags.has(t)) score += 2
      }

      return { candidate, score }
    })

  scored.sort((a, b) => b.score - a.score || b.candidate.rating - a.candidate.rating)
  return scored.slice(0, limit).map((entry) => entry.candidate)
}
