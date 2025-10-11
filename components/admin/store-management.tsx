"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Search, Edit, Trash2, Package, AlertTriangle } from "lucide-react";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Definimos un tipo para el producto para mayor claridad
type Product = {
  id: number;
  name: string;
  category_id: number;
  category_name?: string; // Lo obtenemos del JOIN en la API
  price: number;
  stock_quantity: number;
  min_stock_level: number;
  status: 'active' | 'inactive' | 'out_of_stock';
  description: string;
};

// Componente para el formulario de creación/edición
const ProductForm = ({ onSave, onCancel, categories }: { onSave: (product: any) => void, onCancel: () => void, categories: any[] }) => {
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    price: "",
    stock_quantity: "",
    min_stock_level: "5",
    description: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (value: string) => {
    setFormData(prev => ({ ...prev, category_id: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Convertimos los campos numéricos antes de enviar
    onSave({
      ...formData,
      price: parseFloat(formData.price),
      stock_quantity: parseInt(formData.stock_quantity, 10),
      min_stock_level: parseInt(formData.min_stock_level, 10),
      category_id: parseInt(formData.category_id, 10),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Nombre del Producto</Label>
        <Input id="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div>
        <Label htmlFor="category_id">Categoría</Label>
        <Select value={formData.category_id} onValueChange={handleSelectChange} required>
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={String(category.id)}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Precio (S/)</Label>
          <Input id="price" type="number" value={formData.price} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="stock_quantity">Stock Inicial</Label>
          <Input id="stock_quantity" type="number" value={formData.stock_quantity} onChange={handleChange} required />
        </div>
      </div>
      <div>
        <Label htmlFor="min_stock_level">Stock Mínimo</Label>
        <Input id="min_stock_level" type="number" value={formData.min_stock_level} onChange={handleChange} required />
      </div>
      <div>
        <Label htmlFor="description">Descripción</Label>
        <Textarea id="description" value={formData.description} onChange={handleChange} />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit">Agregar Producto</Button>
      </div>
    </form>
  );
};


export function StoreManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  // Cargar productos y categorías desde la API
  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error al obtener productos:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Asumimos que tienes un endpoint para categorías
  const fetchCategories = async () => {
    try {
      // Si no tienes un API para categorías, puedes mockearlos aquí temporalmente
      // const response = await fetch('/api/categories');
      // const data = await response.json();
      const mockCategories = [
          {id: 1, name: 'Suplementos'}, 
          {id: 2, name: 'Equipos'}, 
          {id: 3, name: 'Ropa Deportiva'}, 
          {id: 4, name: 'Accesorios'}
      ];
      setCategories(mockCategories);
    } catch (error) {
      console.error("Error al obtener categorías:", error);
    }
  };
  
  const handleCreateProduct = async (productData: any) => {
     try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        setIsAddProductOpen(false);
        fetchProducts();
      } else {
        const errorData = await response.json();
        alert(`Error al crear producto: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Error de red al crear producto:", error);
    }
  };
  
  const handleDeleteProduct = async (productId: number) => {
     if (!confirm("¿Estás seguro de que deseas eliminar este producto?")) return;
     try {
      const response = await fetch(`/api/products/${productId}`, { method: 'DELETE' });
      if (response.ok) {
        setProducts(prev => prev.filter(p => p.id !== productId));
      } else {
         const errorData = await response.json();
        alert(`Error al eliminar producto: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Error de red al eliminar producto:", error);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === "all" || String(product.category_id) === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getStockStatus = (product: Product) => {
    if (product.stock_quantity === 0) return { color: "bg-red-100 text-red-800", text: "Sin Stock" };
    if (product.stock_quantity <= product.min_stock_level) return { color: "bg-yellow-100 text-yellow-800", text: "Stock Bajo" };
    return { color: "bg-green-100 text-green-800", text: "En Stock" };
  };

  const lowStockProducts = products.filter((p) => p.stock_quantity <= p.min_stock_level && p.stock_quantity > 0).length;
  const outOfStockProducts = products.filter((p) => p.stock_quantity === 0).length;

  return (
    <div className="space-y-6">
        <div>
            <h2 className="text-3xl font-bold tracking-tight">Gestión de Tienda</h2>
            <p className="text-muted-foreground">Administra el inventario y productos de la tienda</p>
        </div>
        
        {/* ... (Las tarjetas de estadísticas no necesitan cambios) ... */}

        <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="flex gap-4">
                <Input placeholder="Buscar productos..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-64" />
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="w-40">
                        <SelectValue placeholder="Categoría" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas</SelectItem>
                        {categories.map((category) => (
                            <SelectItem key={category.id} value={String(category.id)}>
                                {category.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
            <Dialog open={isAddProductOpen} onOpenChange={setIsAddProductOpen}>
                <DialogTrigger asChild>
                    <Button><Plus className="h-4 w-4 mr-2" />Nuevo Producto</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Agregar Nuevo Producto</DialogTitle>
                        <DialogDescription>Completa la información del producto.</DialogDescription>
                    </DialogHeader>
                    <ProductForm onSave={handleCreateProduct} onCancel={() => setIsAddProductOpen(false)} categories={categories} />
                </DialogContent>
            </Dialog>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Inventario de Productos</CardTitle>
                <CardDescription>
                  {isLoading ? "Cargando..." : `${filteredProducts.length} producto(s) encontrado(s)`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Producto</TableHead>
                            <TableHead>Categoría</TableHead>
                            <TableHead>Precio</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                           <TableRow><TableCell colSpan={6} className="text-center">Cargando productos...</TableCell></TableRow>
                        ) : (
                            filteredProducts.map((product) => {
                                const stockStatus = getStockStatus(product);
                                return (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.category_name || categories.find(c => c.id === product.category_id)?.name}</TableCell>
                                    <TableCell>{formatCurrency(product.price)}</TableCell>
                                    <TableCell>{product.stock_quantity}</TableCell>
                                    <TableCell><Badge className={stockStatus.color}>{stockStatus.text}</Badge></TableCell>
                                    <TableCell>
                                        <div className="flex gap-2">
                                            <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)}><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}