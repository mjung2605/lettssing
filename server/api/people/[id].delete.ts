import { authorizedSupabase } from '../../utils/authorizedSupabase'

export default defineEventHandler(async (event) => {
  const supabase = await authorizedSupabase(event)
  const id = event.context.params?.id

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Eintrags-ID fehlt.' })
  }

  const { data: person, error: lookupError } = await supabase
    .from('people')
    .select('id, img')
    .eq('id', id)
    .maybeSingle()

  if (lookupError) {
    console.error('Der Vorstandseintrag konnte vor dem Entfernen nicht geladen werden:', lookupError)
    throw createError({ statusCode: 500, statusMessage: 'Der Eintrag konnte nicht geladen werden.' })
  }
  if (!person) {
    throw createError({ statusCode: 404, statusMessage: 'Eintrag nicht gefunden.' })
  }

  const { data: deletedPerson, error: deleteError } = await supabase
    .from('people')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (deleteError) {
    console.error('Der Vorstandseintrag konnte nicht entfernt werden:', deleteError)
    throw createError({ statusCode: 500, statusMessage: 'Der Eintrag konnte nicht entfernt werden.' })
  }
  if (!deletedPerson) {
    throw createError({ statusCode: 404, statusMessage: 'Eintrag nicht gefunden.' })
  }

  let storageDeleted = true
  let imageStillUsed = false
  if (person.img) {
    try {
      const config = useRuntimeConfig()
      const path = getPublicPeopleObjectPath(person.img, new URL(config.public.SUPABASE_URL).origin)
      if (!path) {
        storageDeleted = false
        console.error('Das Bild liegt nicht in einem erkannten öffentlichen people-Bucket-Pfad:', person.img)
      } else {
        const { data: references, error: referenceError } = await supabase
          .from('people')
          .select('id')
          .eq('img', person.img)
          .limit(1)

        if (referenceError) {
          storageDeleted = false
          console.error('Andere Verwendungen des Bildes konnten nicht geprüft werden:', referenceError)
        } else if (references?.length) {
          imageStillUsed = true
        } else {
          try {
            const { error: storageError } = await supabase.storage.from('people').remove([path])
            if (storageError) {
              storageDeleted = false
              console.error('Das Bild konnte nicht aus dem people-Storage gelöscht werden:', storageError)
            }
          } catch (storageError) {
            storageDeleted = false
            console.error('Das Bild konnte nicht aus dem people-Storage gelöscht werden:', storageError)
          }
        }
      }
    } catch (storageError) {
      storageDeleted = false
      console.error('Das Bild konnte nicht aus dem people-Storage gelöscht werden:', storageError)
    }
  }

  return { id: deletedPerson.id, storageDeleted, imageStillUsed }
})

function getPublicPeopleObjectPath(value: string, supabaseOrigin: string) {
  try {
    const url = new URL(value)
    const prefix = '/storage/v1/object/public/people/'
    if (url.origin !== supabaseOrigin || !url.pathname.startsWith(prefix)) return null

    const path = decodeURIComponent(url.pathname.slice(prefix.length))
    return path && !path.split('/').includes('..') ? path : null
  } catch {
    return null
  }
}
