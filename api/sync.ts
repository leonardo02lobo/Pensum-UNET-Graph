import { neon } from '@neondatabase/serverless'

const ID_REGEX = /^[0-9a-f]{64}$/
const MAX_PAYLOAD_BYTES = 512 * 1024

let tablaInicializada = false

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function obtenerSql() {
  const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!url) return null
  return neon(url)
}

async function asegurarTabla(sql: ReturnType<typeof neon<false, false>>) {
  if (tablaInicializada) return
  await sql`
    CREATE TABLE IF NOT EXISTS sync_blobs (
      sync_id CHAR(64) PRIMARY KEY,
      payload TEXT NOT NULL,
      revision INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `
  tablaInicializada = true
}

export async function GET(request: Request): Promise<Response> {
  const sql = obtenerSql()
  if (!sql) {
    return json({ error: 'Sincronización no configurada en el servidor.' }, 503)
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id') ?? ''
  if (!ID_REGEX.test(id)) {
    return json({ error: 'Identificador de sincronización inválido.' }, 400)
  }

  try {
    await asegurarTabla(sql)
    const filas = await sql`
      SELECT payload, revision, updated_at
      FROM sync_blobs
      WHERE sync_id = ${id}
      LIMIT 1
    `
    if (filas.length === 0) {
      return json({ error: 'No existe respaldo para esta llave.' }, 404)
    }

    const fila = filas[0] as { payload: string; revision: number; updated_at: string | Date }
    return json({
      payload: fila.payload,
      revision: Number(fila.revision),
      updatedAt: new Date(fila.updated_at).toISOString(),
    })
  } catch {
    return json({ error: 'Error interno al leer el respaldo.' }, 500)
  }
}

export async function PUT(request: Request): Promise<Response> {
  const sql = obtenerSql()
  if (!sql) {
    return json({ error: 'Sincronización no configurada en el servidor.' }, 503)
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Cuerpo JSON inválido.' }, 400)
  }

  if (typeof body !== 'object' || body === null) {
    return json({ error: 'Cuerpo inválido.' }, 400)
  }

  const { id, payload, expectedRevision } = body as Record<string, unknown>
  if (typeof id !== 'string' || !ID_REGEX.test(id)) {
    return json({ error: 'Identificador de sincronización inválido.' }, 400)
  }
  if (typeof payload !== 'string' || payload.length === 0 || payload.length > MAX_PAYLOAD_BYTES) {
    return json({ error: 'Payload inválido o excede el límite permitido.' }, 400)
  }
  if (
    typeof expectedRevision !== 'number' ||
    !Number.isInteger(expectedRevision) ||
    expectedRevision < 0
  ) {
    return json({ error: 'expectedRevision inválido.' }, 400)
  }

  try {
    await asegurarTabla(sql)

    if (expectedRevision === 0) {
      const insertado = await sql`
        INSERT INTO sync_blobs (sync_id, payload, revision, updated_at)
        VALUES (${id}, ${payload}, 1, NOW())
        ON CONFLICT (sync_id) DO NOTHING
        RETURNING revision, updated_at
      `
      if (insertado.length > 0) {
        const fila = insertado[0] as { revision: number; updated_at: string | Date }
        return json({
          revision: Number(fila.revision),
          updatedAt: new Date(fila.updated_at).toISOString(),
        })
      }
    } else {
      const actualizado = await sql`
        UPDATE sync_blobs
        SET payload = ${payload}, revision = revision + 1, updated_at = NOW()
        WHERE sync_id = ${id} AND revision = ${expectedRevision}
        RETURNING revision, updated_at
      `
      if (actualizado.length > 0) {
        const fila = actualizado[0] as { revision: number; updated_at: string | Date }
        return json({
          revision: Number(fila.revision),
          updatedAt: new Date(fila.updated_at).toISOString(),
        })
      }
    }

    const existente = await sql`
      SELECT payload, revision, updated_at
      FROM sync_blobs
      WHERE sync_id = ${id}
      LIMIT 1
    `
    if (existente.length === 0) {
      return json({ error: 'El respaldo no existe aún.' }, 404)
    }

    const fila = existente[0] as { payload: string; revision: number; updated_at: string | Date }
    return json(
      {
        error: 'conflict',
        payload: fila.payload,
        revision: Number(fila.revision),
        updatedAt: new Date(fila.updated_at).toISOString(),
      },
      409,
    )
  } catch {
    return json({ error: 'Error interno al guardar el respaldo.' }, 500)
  }
}
