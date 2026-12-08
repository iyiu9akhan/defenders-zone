import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { ProductDetails } from "@/components/product/ProductDetails"
import { siteConfig } from "@/config/site"
import {
  getProductBySlug,
  getRelatedProducts,
  products,
} from "@/data/products"

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }))
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProductBySlug(slug)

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

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProductBySlug(slug)

  if (!product) {
    notFound()
  }

  const relatedProducts = getRelatedProducts(product, 4)

  return <ProductDetails product={product} relatedProducts={relatedProducts} />
}
