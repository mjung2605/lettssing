import { createClient } from '@supabase/supabase-js'

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  if (!config.public.SUPABASE_URL || !config.public.SUPABASE_ANON_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'Supabase ist nicht konfiguriert.' })
  }

  const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY)
  const { data, error } = await supabase
    .from('people')
    .select('id, img, name, role, isGroup')
    .order('id', { ascending: true })

  if (error) {
    console.error('Die Vorstandsdaten konnten nicht geladen werden:', error)
    throw createError({ statusCode: 500, statusMessage: 'Die Vorstandsdaten konnten nicht geladen werden.' })
  }

  return data
})
