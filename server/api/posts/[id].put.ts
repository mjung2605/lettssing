import { authorizedSupabase } from '../../utils/authorizedSupabase'
import { isValidEventDate } from '../../utils/eventDate'

export default defineEventHandler(async (e) => {

    const supabase = await authorizedSupabase(e)

    const body = await readBody(e); // title, description, //// teaser_img, img
    const id = e.context.params?.id;
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : '';
    const hasEventDate = Object.prototype.hasOwnProperty.call(body ?? {}, 'event_date');
    const eventDate = body?.event_date;
    const gallery = body?.img;
    const teaserImage = body?.teaser_img;
    const teaserRightImage = body?.teaser_right;

    if (!id || !title || !description) {
        throw createError({ statusCode: 400, statusMessage: 'Artikel, Titel und Beschreibung sind erforderlich.' });
    }
    if (hasEventDate && !isValidEventDate(eventDate)) {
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

    const updates = {
        title,
        text: description,
        img: gallery,
        teaser_img: teaserImage,
        teaser_right: teaserRightImage,
        ...(hasEventDate ? { event_date: eventDate } : {})
    }

    const { data, error } = await supabase
        .from('posts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
    if(error) {
        console.error('Das Ändern hat in der Server Route nicht funktioniert: ', error);
        throw createError({ statusCode: 500, statusMessage: 'Der Artikel konnte nicht aktualisiert werden.' });
    }

    return data;
})