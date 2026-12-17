import { HomeClient } from "@/components/home/HomeClient"
import { getProducts } from "@/lib/api"

// Home page: fetches products at build time; client refreshes from the API after mount
export default async function Page() {
  const products = await getProducts()
  return <HomeClient initialProducts={products} />
}
