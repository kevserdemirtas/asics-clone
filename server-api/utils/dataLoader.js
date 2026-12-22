import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.resolve(__dirname, '../data')

function readJsonFile(filename) {
  const filePath = path.join(DATA_DIR, filename)
  const raw = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(raw)
}

export function loadCatalogData() {
  const products = readJsonFile('products.json')
  const categories = readJsonFile('categories.json')
  const brands = readJsonFile('brands.json')
  const campaigns = readJsonFile('campaigns.json')
  const banners = readJsonFile('banners.json')
  const reviews = readJsonFile('reviews.json')

  // Dynamically compute product counts to guarantee accuracy
  const categoryCountMap = new Map()
  const brandCountMap = new Map()

  for (const product of products) {
    categoryCountMap.set(product.categorySlug, (categoryCountMap.get(product.categorySlug) ?? 0) + 1)
    brandCountMap.set(product.brandId, (brandCountMap.get(product.brandId) ?? 0) + 1)
  }

  const normalizedCategories = categories
    .map((category) => ({
      ...category,
      productCount: categoryCountMap.get(category.slug) ?? 0,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder)

  const normalizedBrands = brands.map((brand) => ({
    ...brand,
    productCount: brandCountMap.get(brand.id) ?? 0,
  }))

  return {
    products,
    categories: normalizedCategories,
    brands: normalizedBrands,
    campaigns,
    banners,
    reviews,
  }
}
