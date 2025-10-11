// File: components/client/store-client.tsx

"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, ShoppingCart, Plus, Minus, Star } from "lucide-react"

// 🔹 Formateador de moneda (S/ PEN)
const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value ?? 0)

type Category = "Suplementos" | "Equipos" | "Ropa" | "Accesorios"

type Product = {
  id: number
  name: string
  category: Category
  price: number
  originalPrice?: number
  stock: number
  rating: number
  reviews: number
  description: string
  image: string
  discount?: number
}

// 🚨 CORRECCIÓN: Se añade userId a las props
export function StoreClient({ userId }: { userId: number }) { 
  const [searchTerm, setSearchTerm] = useState("")
  const [filterCategory, setFilterCategory] = useState<string>("all")
  const [cart, setCart] = useState<Record<number, number>>({})

  // Mock products data (precios asumidos en PEN)
  const products: Product[] = [
    {
      id: 1,
      name: "Proteína Whey Premium",
      category: "Suplementos",
      price: 45.99,
      originalPrice: 52.99,
      stock: 25,
      rating: 4.8,
      reviews: 124,
      description: "Proteína de alta calidad para desarrollo muscular",
      image: "/protein-powder.jpg",
      discount: 13,
    },
    {
      id: 2,
      name: "Creatina Monohidrato",
      category: "Suplementos",
      price: 24.99,
      stock: 15,
      rating: 4.6,
      reviews: 89,
      description: "Creatina pura para fuerza y potencia",
      image: "/creatine-supplement.jpg",
    },
    {
      id: 3,
      name: "Camiseta Deportiva BENEFIT",
      category: "Ropa",
      price: 15.99,
      stock: 50,
      rating: 4.4,
      reviews: 67,
      description: "Camiseta cómoda para entrenamientos",
      image: "/cristo.png",
    },
    {
      id: 4,
      name: "Botella de Agua Premium",
      category: "Accesorios",
      price: 12.99,
      stock: 30,
      rating: 4.7,
      reviews: 156,
      description: "Botella deportiva libre de BPA con aislamiento",
      image: "/reusable-water-bottle.png",
    },
    {
      id: 5,
      name: "Bandas de Resistencia Set",
      category: "Equipos",
      price: 19.99,
      stock: 20,
      rating: 4.5,
      reviews: 93,
      description: "Set completo de bandas para entrenamiento en casa",
      image: "/resistance-bands-exercise.png",
    },
    {
      id: 6,
      name: "Pre-Entreno Energía",
      category: "Suplementos",
      price: 29.99,
      stock: 12,
      rating: 4.3,
      reviews: 78,
      description: "Fórmula avanzada para máxima energía",
      image: "/pre-workout-supplement.png",
    },
  ]

  const categories: Category[] = ["Suplementos", "Equipos", "Ropa", "Accesorios"]

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === "all" || product.category === filterCategory
    return matchesSearch && matchesCategory
  })

  const addToCart = (productId: number) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] || 0) + 1 }))
  }

  const removeFromCart = (productId: number) => {
    setCart((prev) => {
      const next = { ...prev }
      if ((next[productId] ?? 0) > 1) next[productId] -= 1
      else delete next[productId]
      return next
    })
  }

  const getTotalItems = () =>
    Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  const getTotalPrice = () =>
    Object.entries(cart).reduce((sum, [productId, qty]) => {
      const product = products.find((p) => p.id === Number(productId))
      return sum + (product?.price || 0) * qty
    }, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Tienda BENEFIT (User ID: {userId})</h2>
        <p className="text-muted-foreground">Encuentra todo lo que necesitas para tu entrenamiento</p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-muted-foreground" />
            <Input
              placeholder="Buscar productos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>

          <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Categoría" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category} value={category}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Cart Summary */}
        {getTotalItems() > 0 && (
          <Card className="w-fit">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span className="font-medium">{getTotalItems()} productos</span>
                </div>
                <div className="text-lg font-bold">{formatCurrency(Number(getTotalPrice().toFixed(2)))}</div>
                <Button size="sm">Ver Carrito</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="overflow-hidden">
            <div className="relative">
              <img
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              {product.discount && (
                <Badge className="absolute top-2 left-2 bg-red-500 text-white">-{product.discount}%</Badge>
              )}
              <Badge className="absolute top-2 right-2 bg-background/80 text-foreground">{product.category}</Badge>
            </div>

            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold">{product.name}</h3>
                <p className="text-sm text-muted-foreground">{product.description}</p>

                <div className="flex items-center gap-2">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {product.rating} ({product.reviews} reseñas)
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold">{formatCurrency(product.price)}</span>
                    {product.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        {formatCurrency(product.originalPrice)}
                      </span>
                    )}
                  </div>
                  <Badge variant="outline">{product.stock} disponibles</Badge>
                </div>

                <div className="flex items-center justify-between pt-2">
                  {cart[product.id] ? (
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => removeFromCart(product.id)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="font-medium">{cart[product.id]}</span>
                      <Button size="sm" variant="outline" onClick={() => addToCart(product.id)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={() => addToCart(product.id)} className="flex-1">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Agregar
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No se encontraron productos que coincidan con tu búsqueda.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}