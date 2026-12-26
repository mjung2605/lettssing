import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

export async function authorizedSupabase(event: H3Event) {
  const config = useRuntimeConfig()
  const authorization = getHeader(event, 'authorization')
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]

  if (!token) {
    throw createError({ statusCode: 401, statusMessage: 'Anmeldung erforderlich.' })
  }
  if (!config.public.SUPABASE_URL || !config.public.SUPABASE_ANON_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'Supabase ist nicht konfiguriert.' })
  }

  const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  })

  const { error } = await supabase.auth.getUser(token)
  if (error) {
    if (error.status === 400 || error.status === 401 || error.status === 403) {
      throw createError({ statusCode: 401, statusMessage: 'Anmeldung ungültig oder abgelaufen.' })
    }
    console.error('Der Supabase-Anmeldestatus konnte nicht geprüft werden:', error)
    throw createError({ statusCode: 503, statusMessage: 'Der Anmeldedienst ist momentan nicht erreichbar.' })
  }

  return supabase
}
