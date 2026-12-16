"use client"

import { useEffect, useState } from "react"

type Product = {
  _id: string
  name: string
  brand: string
  price: number
  category: string
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://defenders-zone-server.vercel.app"

export default function TestProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server error: ${res.status}`)
        return res.json()
      })
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ padding: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
        Products test ({products.length})
      </h1>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      <div style={{ display: "grid", gap: 12 }}>
        {products.map((p) => (
          <div
            key={p._id}
            style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12 }}
          >
            <strong>{p.name}</strong>
            <div>Brand: {p.brand}</div>
            <div>Price: {p.price} BDT</div>
            <div>Category: {p.category}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
