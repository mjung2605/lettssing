import { authorizedSupabase } from '../../utils/authorizedSupabase'

export default defineEventHandler(async (event) => {
  const supabase = await authorizedSupabase(event)
  const id = event.context.params?.id
  const body = await readBody(event)
  const name = typeof body?.name === 'string' ? body.name.trim() : null
  const role = typeof body?.role === 'string' ? body.role.trim() : null
  const image = body?.img
  const isGroup = body?.isGroup

  if (!id || name === null || role === null || typeof isGroup !== 'boolean') {
    throw createError({ statusCode: 400, statusMessage: 'Name, Rolle und Gruppenstatus müssen gültig angegeben werden.' })
  }
  if (image !== null && typeof image !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Das Bild muss als URL angegeben werden.' })
  }
  if (!isGroup && (!name || !role)) {
    throw createError({ statusCode: 400, statusMessage: 'Für ein Vorstandsmitglied sind Name und Rolle erforderlich.' })
  }

  const { data, error } = await supabase
    .from('people')
    .update({ img: image, name: isGroup ? '' : name, role: isGroup ? '' : role, isGroup: isGroup })
    .eq('id', id)
    .select('id, img, name, role, isGroup')
    .single()

  if (error) {
    console.error('Die Vorstandsdaten konnten nicht gespeichert werden:', error)
    throw createError({ statusCode: 500, statusMessage: 'Die Vorstandsdaten konnten nicht gespeichert werden.' })
  }

  const { isGroup: groupStatus, ...person } = data
  return { ...person, isGroup: groupStatus }
})
