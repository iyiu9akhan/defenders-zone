import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProductDetails } from "@/components/product/ProductDetails"
import { RelatedProducts } from "@/components/product/RelatedProducts"
import { siteConfig } from "@/config/site"
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/api"
import type { Product } from "@/types"

export const revalidate = 60
export const dynamicParams = true

export async function generateStaticParams() {
  try {
    const products = await getProducts()
    return products.map((product) => ({ slug: product.slug }))
  } catch {
    return []
  }
}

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

// Non-blocking related products section streamed via Suspense
async function RelatedProductsSection({ product }: { product: Product }) {
  const allProducts = await getProducts().catch(() => [])
  const relatedProducts = getRelatedProducts(product, allProducts, 4)
  return <RelatedProducts products={relatedProducts} />
}

// Product details server page: loads product immediately and streams related items
export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  return (
    <ProductDetails
      product={product}
      relatedSection={
        <Suspense fallback={null}>
          <RelatedProductsSection product={product} />
        </Suspense>
      }
    />
  )
}
