import { authorizedSupabase } from '../utils/authorizedSupabase'
import { isValidEventDate } from '../utils/eventDate'

export default defineEventHandler(async (e) => {
    const supabase = await authorizedSupabase(e)

    const body = await readBody(e);
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const eventDate = body?.event_date ?? null;
    const gallery = body?.img ?? [];
    const teaserImage = body?.teaser_img ?? null;
    const teaserRightImage = body?.teaser_right ?? null;

    if (!title || !description) {
        throw createError({ statusCode: 400, statusMessage: 'Titel und Beschreibung sind erforderlich.' });
    }
    if (!isValidEventDate(eventDate)) {
        throw createError({ statusCode: 400, statusMessage: 'Das Archivierungsdatum ist ungültig.' });
    }
    if (!Array.isArray(gallery) || gallery.some(url => typeof url !== 'string')) {
        throw createError({ statusCode: 400, statusMessage: 'Die Galerie muss eine Liste von URLs sein.' });
    }
    if (teaserImage !== null && typeof teaserImage !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'Das Vorschaubild muss eine URL sein.' });
    }
    if (teaserRightImage !== null && typeof teaserRightImage !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'Der QR-Code muss eine URL sein.' });
    }

    const { data, error } = await supabase
        .from('posts')
        .insert({
            title,
            text: description,
            event_date: eventDate,
            img: gallery,
            teaser_img: teaserImage,
            teaser_right: teaserRightImage
        })
        .select()
        .single();
    if(error) {
        console.error('Das Hochladen hat in der Server Route nicht funktioniert: ', error);
        throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht gespeichert werden.' });
    }

    return data;
})