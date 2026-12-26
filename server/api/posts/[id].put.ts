import { createClient } from "@supabase/supabase-js";

export default defineEventHandler(async (e) => {

    const config = useRuntimeConfig();
    const supabase = createClient(config.public.SUPABASE_URL, config.public.SUPABASE_ANON_KEY);

    const body = await readBody(e); // title, description, //// teaser_img, img
    const id = e.context.params?.id;
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';

    if (!id || !title || !description) {
        throw createError({ statusCode: 400, statusMessage: 'Artikel, Titel und Beschreibung sind erforderlich.' });
    }

    const { data, error } = await supabase
        .from('posts')
        .update({ title, text: description })
        .eq('id', id)
        .select()
        .single();
    if(error) {
        console.error('Das Ändern hat in der Server Route nicht funktioniert: ', error);
        throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht aktualisiert werden.' });
    }

    return data;
})