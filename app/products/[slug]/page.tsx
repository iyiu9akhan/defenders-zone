import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProductDetails } from "@/components/product/ProductDetails"
import { siteConfig } from "@/config/site"
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/api"

export const dynamicParams = false

export async function generateStaticParams() {
  const products = await getProducts()
  return products.map((product) => ({ slug: product.slug }))
}

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

// Generate static metadata from the database product at build time
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    return {
      title: `Product Not Found | ${siteConfig.brandName}`,
    }
  }
  return {
    title: `${product.name} | ${siteConfig.brandName}`,
    description: product.shortDescription,
  }
}

// Product details static page: bakes product and related items at build time; client refreshes after mount
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getProducts(),
  ])

  if (!product) {
    notFound()
  }

  const relatedProducts = getRelatedProducts(product, allProducts, 4)

  return <ProductDetails product={product} relatedProducts={relatedProducts} />
}
