// File: app/api/products/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener todos los productos de la tienda
 */
export async function GET() {
  try {
    // Se une con la tabla de categorías para obtener el nombre de la categoría, lo cual es útil para el frontend.
    const products = await executeQuery(
      `SELECT p.*, c.name as category_name 
       FROM store_products p 
       JOIN store_categories c ON p.category_id = c.id`, 
      []
    );
    return NextResponse.json(products);
  } catch (error: any) {
    console.error("Error al obtener productos:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR POST: Crear un nuevo producto (con validaciones)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, stock_quantity, category_id, min_stock_level } = body;

    // --- VALIDACIONES (ALARMAS) ---

    // 1. Validar campos obligatorios
    if (!name || !price || !stock_quantity || !category_id) {
      return NextResponse.json(
        { message: "Nombre, precio, stock y categoría son obligatorios." },
        { status: 400 } // Bad Request
      );
    }

    // 2. Validar que los campos numéricos sean positivos
    if (price <= 0 || stock_quantity < 0) {
      return NextResponse.json(
        { message: "El precio y el stock deben ser números positivos." },
        { status: 400 }
      );
    }

    // Si las validaciones pasan, se procede a guardar.

    const result = await executeQuery(
      `INSERT INTO store_products (name, description, price, stock_quantity, category_id, min_stock_level, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'active')`,
      [name, description, price, stock_quantity, category_id, min_stock_level || 5]
    );

    return NextResponse.json({ message: "Producto creado exitosamente", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear el producto:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}