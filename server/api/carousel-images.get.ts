import { createClient } from '@supabase/supabase-js'

type StorageEntry = {
  id: string | null
  name: string
}

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  if (!config.public.SUPABASE_URL || !config.public.SUPABASE_ANON_KEY) {
    throw createError({ statusCode: 500, statusMessage: 'Supabase ist nicht konfiguriert.' })
  }

  const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY)
  const bucket = supabase.storage.from('carousel_images')
  const files: Array<{ path: string, url: string }> = []

  async function listFiles(prefix = '') {
    let offset = 0

    while (true) {
      const { data, error } = await bucket.list(prefix, {
        limit: 1000,
        offset,
        sortBy: { column: 'name', order: 'asc' }
      })

      if (error) {
        console.error('Die Startseitenbilder konnten nicht aus dem Storage geladen werden:', error)
        throw createError({ statusCode: 500, statusMessage: 'Die Startseitenbilder konnten nicht geladen werden.' })
      }

      for (const entry of data as StorageEntry[]) {
        const path = prefix ? `${prefix}/${entry.name}` : entry.name
        if (entry.id === null) {
          await listFiles(path)
        } else {
          files.push({ path, url: bucket.getPublicUrl(path).data.publicUrl })
        }
      }

      if (data.length < 1000) break
      offset += data.length
    }
  }

  await listFiles()
  return files.sort((first, second) => first.path.localeCompare(second.path))
})
