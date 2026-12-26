import { authorizedSupabase } from '../../utils/authorizedSupabase'

export default defineEventHandler(async (event) => {
  const supabase = await authorizedSupabase(event)
  const config = useRuntimeConfig()
  const id = event.context.params?.id

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Artikel-ID fehlt.' })
  }

  const { data: post, error: lookupError } = await supabase
    .from('posts')
    .select('id, img, teaser_img, teaser_right')
    .eq('id', id)
    .maybeSingle()

  if (lookupError) {
    console.error('Der Post vor dem Löschen konnte nicht geladen werden:', lookupError)
    throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht geladen werden.' })
  }
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Artikel nicht gefunden.' })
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

  const pathsByBucket = {
    images: new Set<string>(),
    teasers: new Set<string>()
  }
  const publicUrls = [
    ...(Array.isArray(post.img) ? post.img : []),
    post.teaser_img,
    post.teaser_right
  ]
  const supabaseOrigin = new URL(config.public.SUPABASE_URL).origin

  for (const value of publicUrls) {
    if (typeof value !== 'string') continue

    for (const bucket of Object.keys(pathsByBucket) as Array<keyof typeof pathsByBucket>) {
      const path = getPublicObjectPath(value, bucket, supabaseOrigin)
      if (path) pathsByBucket[bucket].add(path)
    }
  }

  let storageDeleted = true
  for (const bucket of Object.keys(pathsByBucket) as Array<keyof typeof pathsByBucket>) {
    const paths = [...pathsByBucket[bucket]]
    if (!paths.length) continue

    const { error: storageError } = await supabase.storage.from(bucket).remove(paths)
    if (storageError) {
      storageDeleted = false
      console.error(`Storage-Dateien aus "${bucket}" konnten nicht gelöscht werden:`, storageError)
    }
  }

  return { id: data.id, storageDeleted }
})

function getPublicObjectPath(value: string, bucket: 'images' | 'teasers', supabaseOrigin: string) {
  try {
    const url = new URL(value)
    const prefix = `/storage/v1/object/public/${bucket}/`
    if (url.origin !== supabaseOrigin || !url.pathname.startsWith(prefix)) return null

    const path = decodeURIComponent(url.pathname.slice(prefix.length))
    return path && !path.split('/').includes('..') ? path : null
  } catch {
    return null
  }
}
