// File: app/api/client/membership/[userId]/route.ts
import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function GET(request: Request, { params }: { params: { userId: string } }) {
    try {
        const membership = (await executeQuery(
            `SELECT um.*, mp.name as planName, mp.price, mp.description, mp.features 
             FROM user_memberships um
             JOIN membership_plans mp ON um.membership_plan_id = mp.id
             WHERE um.user_id = ? AND um.status = 'active'
             LIMIT 1`,
            [params.userId]
        )) as any[];

        if (membership.length === 0) {
            // Si no tiene membresía, devolvemos un objeto vacío
            return NextResponse.json(null);
        }
        // Parseamos las features que vienen como string JSON
        membership[0].features = JSON.parse(membership[0].features || '[]');
        return NextResponse.json(membership[0]);
    } catch (error) {
        console.error("Error al obtener la membresía del cliente:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}