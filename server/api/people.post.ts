import { authorizedSupabase } from '../utils/authorizedSupabase'

export default defineEventHandler(async (event) => {
  const supabase = await authorizedSupabase(event)
  const body = await readBody(event)
  const image = body?.img
  const isGroup = body?.isGroup
  const name = typeof body?.name === 'string' ? body.name.trim() : null
  const role = typeof body?.role === 'string' ? body.role.trim() : null

  if (typeof image !== 'string' || !image.trim()) {
    throw createError({ statusCode: 400, statusMessage: 'Ein Bild ist erforderlich.' })
  }
  if (typeof isGroup !== 'boolean' || name === null || role === null) {
    throw createError({ statusCode: 400, statusMessage: 'Name, Rolle und Gruppenstatus müssen gültig angegeben werden.' })
  }
  if (!isGroup && (!name || !role)) {
    throw createError({ statusCode: 400, statusMessage: 'Für ein Vorstandsmitglied sind Name und Rolle erforderlich.' })
  }

  const { data, error } = await supabase
    .from('people')
    .insert({
      img: image,
      name: isGroup ? '' : name,
      role: isGroup ? '' : role,
      isGroup: isGroup
    })
    .select('id, img, name, role, isGroup')
    .single()

  if (error) {
    console.error('Der Vorstandseintrag konnte nicht hinzugefügt werden:', error)
    throw createError({ statusCode: 500, statusMessage: 'Der Vorstandseintrag konnte nicht hinzugefügt werden.' })
  }

  const { isGroup: groupStatus, ...person } = data
  return { ...person, isGroup: groupStatus }
})
