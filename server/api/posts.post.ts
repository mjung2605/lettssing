import { createClient } from "@supabase/supabase-js";

export default defineEventHandler(async (e) => {

    const config = useRuntimeConfig();
    const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY);

    const body = await readBody(e);
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';

    if (!title || !description) {
        throw createError({ statusCode: 400, statusMessage: 'Titel und Beschreibung sind erforderlich.' });
    }

    const { data, error } = await supabase
        .from('posts')
        .insert({ title, text: description })
        .select()
        .single();
    if(error) {
        console.error('Das Hochladen hat in der Server Route nicht funktioniert: ', error);
        throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht gespeichert werden.' });
    }

    return data;
})