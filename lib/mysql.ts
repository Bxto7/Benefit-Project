import mysql, { Pool } from "mysql2/promise"

// Configuración de conexión a MySQL
const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "benefit_gym",
  port: Number.parseInt(process.env.DB_PORT || "3306"),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
}

// Pool de conexiones (inicialmente undefined o el pool)
let pool: Pool | undefined = undefined;

if (process.env.DB_HOST) {
    // Si DB_HOST está definido (Runtime en Docker Compose)
    pool = mysql.createPool(dbConfig);
} else {
    // Si DB_HOST no está definido (Build Time en Dockerfile)
    console.warn("ADVERTENCIA: La conexión a la base de datos se omitió (DB_HOST no configurado). Esto es normal durante el paso de 'npm run build'.");
}

export async function executeQuery(query: string, params: any[] = []) {
  if (!pool) {
    // 👈 CORRECCIÓN CRÍTICA: Retorna un array vacío para simular una consulta vacía exitosa.
    return []; 
  }
    
  try {
    const [results] = await pool.execute(query, params)
    return results
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

export async function getConnection() {
  if (!pool) {
    // 👈 CORRECCIÓN: Retorna null, indicando que no hay conexión disponible.
    return null;
  }
  return await pool.getConnection()
}

export default pool