import { createClient, type User } from '@supabase/supabase-js'

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig()
  const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY)
  const user = useState<User | null>('supabase-user', () => null)
  const ready = useState('supabase-auth-ready', () => false)
  const authError = useState('supabase-auth-error', () => '')

  supabase.auth.onAuthStateChange((_event, session) => {
    user.value = session?.user ?? null
    ready.value = true
    authError.value = ''
  })

  const { data, error } = await supabase.auth.getSession()
  if (error) {
    authError.value = 'Der Anmeldestatus konnte nicht geladen werden.'
    console.error('Supabase-Anmeldestatus konnte nicht geladen werden:', error)
  } else {
    user.value = data.session?.user ?? null
  }
  ready.value = true

  return {
    provide: { supabase }
  }
})
