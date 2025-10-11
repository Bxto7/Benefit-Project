// File: app/api/products/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener un producto específico por su ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const products = (await executeQuery("SELECT * FROM store_products WHERE id = ?", [id])) as any[];

    if (products.length === 0) {
      return NextResponse.json({ message: "Producto no encontrado" }, { status: 404 });
    }

    return NextResponse.json(products[0]);
  } catch (error: any) {
    console.error(`Error al obtener el producto ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR PUT: Actualizar un producto existente
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, description, price, stock_quantity, category_id, min_stock_level, status } = body;

    // --- VALIDACIONES (ALARMAS) ---
    if (!name || !price || !stock_quantity || !category_id || !status) {
      return NextResponse.json(
        { message: "Nombre, precio, stock, categoría y estado son obligatorios." },
        { status: 400 }
      );
    }
    if (price <= 0 || stock_quantity < 0) {
      return NextResponse.json(
        { message: "El precio y el stock deben ser números positivos." },
        { status: 400 }
      );
    }

    await executeQuery(
      `UPDATE store_products SET 
       name = ?, description = ?, price = ?, stock_quantity = ?, 
       category_id = ?, min_stock_level = ?, status = ?
       WHERE id = ?`,
      [name, description, price, stock_quantity, category_id, min_stock_level, status, id]
    );

    return NextResponse.json({ message: "Producto actualizado exitosamente" });
  } catch (error: any) {
    console.error(`Error al actualizar el producto ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR DELETE: Eliminar un producto
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    await executeQuery("DELETE FROM store_products WHERE id = ?", [id]);
    
    return new Response(null, { status: 204 });
  } catch (error: any) {
    console.error(`Error al eliminar el producto ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}