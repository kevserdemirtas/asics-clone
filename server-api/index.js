import express from 'express'
import cors from 'cors'
import { loadCatalogData } from './utils/dataLoader.js'
import { buildPaginationMeta, sendError, sendSuccess } from './utils/response.js'
import {
  filterProducts,
  getRecommendedProducts,
  getSingleQueryValue,
  normalizeText,
  parseBooleanQuery,
  parsePositiveInt,
  sortProducts,
} from './utils/productQuery.js'

const PORT = Number(process.env.PORT) || 3001
const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:3001',
]

const catalog = loadCatalogData()
const app = express()

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        callback(null, true)
        return
      }
      callback(null, true)
    },
    methods: ['GET', 'OPTIONS'],
  }),
)
app.use(express.json())

// 1. GET /api/health
app.get('/api/health', (_req, res) => {
  sendSuccess(
    res,
    {
      status: 'ok',
      service: 'asics-clone-express-api',
      port: PORT,
      counts: {
        products: catalog.products.length,
        categories: catalog.categories.length,
        brands: catalog.brands.length,
        campaigns: catalog.campaigns.length,
        banners: catalog.banners.length,
        reviews: catalog.reviews.length,
      },
    },
    'API çalışıyor',
  )
})

// 2. GET /api/products (filter, sort, pagination)
app.get('/api/products', (req, res) => {
  const page = parsePositiveInt(req.query.page, 1, 1000)
  const limit = parsePositiveInt(req.query.limit, 12, 100)
  const sort = getSingleQueryValue(req.query.sort) || 'featured'

  const filtered = filterProducts(catalog.products, req.query)
  const sorted = sortProducts(filtered, sort)
  const total = sorted.length
  const start = (page - 1) * limit
  const items = sorted.slice(start, start + limit)

  sendSuccess(
    res,
    items,
    total > 0 ? 'Ürünler başarıyla getirildi' : 'Filtre kriterlerine uygun ürün bulunamadı',
    buildPaginationMeta(page, limit, total),
  )
})

// 3. GET /api/products/featured
app.get('/api/products/featured', (req, res) => {
  const limit = parsePositiveInt(req.query.limit, 8, 50)
  const type = normalizeText(getSingleQueryValue(req.query.type)) || 'featured'

  let items
  if (type === 'bestseller') {
    items = catalog.products.filter((p) => p.isBestSeller)
  } else if (type === 'new') {
    items = catalog.products.filter((p) => p.isNew)
  } else if (type === 'sale') {
    items = catalog.products.filter((p) => p.discountPercent > 0)
  } else {
    items = catalog.products.filter((p) => p.isFeatured)
  }

  const sorted =
    type === 'sale'
      ? sortProducts(items, 'discount_desc')
      : type === 'new'
        ? sortProducts(items, 'newest')
        : sortProducts(items, 'featured')

  sendSuccess(res, sorted.slice(0, limit), 'Öne çıkan ürünler getirildi')
})

// 4. GET /api/products/:idOrSlug
app.get('/api/products/:idOrSlug', (req, res) => {
  const key = normalizeText(req.params.idOrSlug)
  const product = catalog.products.find(
    (item) => normalizeText(item.id) === key || normalizeText(item.slug) === key,
  )

  if (!product) {
    sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Aradığınız ürün bulunamadı')
    return
  }

  sendSuccess(res, product, 'Ürün detayı getirildi')
})

// 5. GET /api/products/:id/reviews
app.get('/api/products/:id/reviews', (req, res) => {
  const key = normalizeText(req.params.id)
  const product = catalog.products.find(
    (item) => normalizeText(item.id) === key || normalizeText(item.slug) === key,
  )

  if (!product) {
    sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Yorumları istenen ürün bulunamadı')
    return
  }

  const page = parsePositiveInt(req.query.page, 1, 100)
  const limit = parsePositiveInt(req.query.limit, 10, 50)
  const sort = normalizeText(getSingleQueryValue(req.query.sort)) || 'newest'

  const productReviews = catalog.reviews.filter((review) => review.productId === product.id)

  const sortedReviews = [...productReviews].sort((a, b) => {
    if (sort === 'highest') return b.rating - a.rating || b.helpfulCount - a.helpfulCount
    if (sort === 'lowest') return a.rating - b.rating
    if (sort === 'helpful') return b.helpfulCount - a.helpfulCount
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })

  const total = sortedReviews.length
  const start = (page - 1) * limit
  const items = sortedReviews.slice(start, start + limit)

  sendSuccess(
    res,
    items,
    'Ürün yorumları getirildi',
    buildPaginationMeta(page, limit, total),
  )
})

// 6. GET /api/products/:id/recommendations
app.get('/api/products/:id/recommendations', (req, res) => {
  const key = normalizeText(req.params.id)
  const product = catalog.products.find(
    (item) => normalizeText(item.id) === key || normalizeText(item.slug) === key,
  )

  if (!product) {
    sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Öneri üretilecek ürün bulunamadı')
    return
  }

  const limit = parsePositiveInt(req.query.limit, 6, 24)
  const recommendations = getRecommendedProducts(product, catalog.products, limit)

  sendSuccess(res, recommendations, 'Önerilen ürünler getirildi')
})

// 7. GET /api/categories
app.get('/api/categories', (req, res) => {
  const featured = parseBooleanQuery(req.query.featured)
  const items =
    featured === undefined
      ? catalog.categories
      : catalog.categories.filter((category) => category.isFeatured === featured)

  sendSuccess(res, items, 'Kategoriler getirildi')
})

// 8. GET /api/categories/:slug
app.get('/api/categories/:slug', (req, res) => {
  const key = normalizeText(req.params.slug)
  const category = catalog.categories.find(
    (item) => normalizeText(item.slug) === key || normalizeText(item.id) === key,
  )

  if (!category) {
    sendError(res, 404, 'CATEGORY_NOT_FOUND', 'Kategori bulunamadı')
    return
  }

  const productsInCategory = catalog.products.filter((p) => p.categoryId === category.id)
  const priceValues = productsInCategory.map((p) => p.price)
  const minPrice = priceValues.length > 0 ? Math.min(...priceValues) : 0
  const maxPrice = priceValues.length > 0 ? Math.max(...priceValues) : 0

  sendSuccess(
    res,
    {
      ...category,
      priceRange: { min: minPrice, max: maxPrice },
      sampleProducts: sortProducts(productsInCategory, 'featured').slice(0, 4),
    },
    'Kategori detayı getirildi',
  )
})

// 9. GET /api/brands
app.get('/api/brands', (req, res) => {
  const featured = parseBooleanQuery(req.query.featured)
  const items =
    featured === undefined
      ? catalog.brands
      : catalog.brands.filter((brand) => brand.isFeatured === featured)

  sendSuccess(res, items, 'Markalar getirildi')
})

// 10. GET /api/campaigns
app.get('/api/campaigns', (req, res) => {
  const active = parseBooleanQuery(req.query.active)
  const items =
    active === undefined
      ? catalog.campaigns
      : catalog.campaigns.filter((campaign) => campaign.isActive === active)

  sendSuccess(res, items, 'Kampanyalar getirildi')
})

// 11. GET /api/banners
app.get('/api/banners', (req, res) => {
  const position = normalizeText(getSingleQueryValue(req.query.position))
  const active = parseBooleanQuery(req.query.active)

  let items = catalog.banners
  if (active !== undefined) {
    items = items.filter((banner) => banner.isActive === active)
  }
  if (position) {
    items = items.filter((banner) => normalizeText(banner.position) === position)
  }

  items = [...items].sort((a, b) => a.displayOrder - b.displayOrder)

  sendSuccess(res, items, 'Bannerlar getirildi')
})

// 12. GET /api/search
app.get('/api/search', (req, res) => {
  const rawQuery = getSingleQueryValue(req.query.q)
  const normalizedQuery = normalizeText(rawQuery)
  const limit = parsePositiveInt(req.query.limit, 8, 50)

  if (!normalizedQuery) {
    sendSuccess(
      res,
      {
        query: '',
        products: [],
        categories: [],
        brands: [],
        totalProducts: 0,
      },
      'Arama terimi girilmedi',
    )
    return
  }

  const matchedProducts = sortProducts(filterProducts(catalog.products, { q: rawQuery }), 'featured')
  const matchedCategories = catalog.categories.filter((cat) =>
    normalizeText(`${cat.name} ${cat.slug} ${cat.description}`).includes(normalizedQuery),
  )
  const matchedBrands = catalog.brands.filter((brand) =>
    normalizeText(`${brand.name} ${brand.slug} ${brand.description}`).includes(normalizedQuery),
  )

  sendSuccess(
    res,
    {
      query: rawQuery,
      products: matchedProducts.slice(0, limit),
      categories: matchedCategories.slice(0, 5),
      brands: matchedBrands.slice(0, 5),
      totalProducts: matchedProducts.length,
    },
    'Arama sonuçları getirildi',
  )
})

// 404 handler (Express 5 safe — no '*' path string)
app.use((req, res) => {
  sendError(res, 404, 'ROUTE_NOT_FOUND', `Endpoint bulunamadı: ${req.method} ${req.originalUrl}`)
})

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[server-api error]', err)
  sendError(res, 500, 'INTERNAL_SERVER_ERROR', 'Sunucuda beklenmeyen bir hata oluştu')
})

app.listen(PORT, () => {
  console.log(`Express API running at http://localhost:${PORT}`)
  console.log(
    `Loaded: ${catalog.products.length} products, ${catalog.categories.length} categories, ${catalog.brands.length} brands, ${catalog.campaigns.length} campaigns, ${catalog.banners.length} banners, ${catalog.reviews.length} reviews`,
  )
})
