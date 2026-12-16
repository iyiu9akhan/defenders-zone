import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProductDetails } from "@/components/product/ProductDetails"
import { siteConfig } from "@/config/site"
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/api"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

// Generate dynamic metadata from the database product
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  try {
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
  } catch {
    return {
      title: `Product | ${siteConfig.brandName}`,
    }
  }
}

// Product details server page: loads product and related items from the API
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getProducts().catch(() => []),
  ])

  if (!product) {
    notFound()
  }

  const relatedProducts = getRelatedProducts(product, allProducts, 4)

  return <ProductDetails product={product} relatedProducts={relatedProducts} />
}
