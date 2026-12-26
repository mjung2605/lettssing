import { authorizedSupabase } from '../../utils/authorizedSupabase'

export default defineEventHandler(async (event) => {
  const supabase = await authorizedSupabase(event)
  const id = event.context.params?.id

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Artikel-ID fehlt.' })
  }

  const { data, error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) {
    console.error('Das Löschen des Posts ist fehlgeschlagen:', error)
    throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht gelöscht werden.' })
  }
  if (!data) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel nicht gefunden.' })
  }

  return { id: data.id }
})
