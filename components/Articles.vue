<template>   
    <v-container class="pl-0 pr-0 pb-16 pt-16">


        <!-- Temp/Hard Code/TODO: Auslagern in eigene Komponente -->
    <!--s
        <v-row class="mb-8">
            <v-col cols="12" class="pa-8">
                <h2>Termine 2026</h2>
                <p><b>Sonntag, 31.05.2026, 9:30 Uhr:</b> Begleitung beim Gottesdienst mit dem Chor "Badeperlen" in der St. Vitus Kirche,  Oelde-Lette.</p>
                <p style="color: red"><b>Fällt aus! <s>Samstag, 27.06.2026, 16:30 Uhr: </s></b><s>Konzert mit "Badeperlen" in der Konzerthalle in Bad Salzuflen, Parkstraße 20.</s></p>
                <p><b>Samstag, 04.07.2026, 19:00 Uhr:</b> Musikalischer Sommerabend Spielmannszug "Frei Weg" Lette im Heimathaus, Beelener Str. 5, Oelde-Lette.</p>
            </v-col>
        </v-row>

    -->

        <v-row>
            <v-col v-for="post in posts"
            :key="post.id"
            cols="12" class="pb-8">
                <v-lazy>
                    <v-sheet class="d-flex flex-column flex-md-row ga-md-4 justify-center pa-4" color="transparent">
                        <v-img cover :src="post.teaser_img" class="article-teaser-img" alt="Bild von Veranstaltungs-Poster"></v-img>
                        <v-container class="d-flex flex-column ga-4 align-start pa-0 pa-md-4">
                            <h2>{{ post.title }}</h2>
                            <p v-html="post.text.length > 700 ? post.text.slice(0, 700) + '...' : post.text" > </p>
                            <v-img v-if="post.teaser_right" :src="post.teaser_right" class="article-teaser-right" alt="Link zu Ticketverkauf"></v-img>
                            <Button v-if="post.img" text="Mehr Lesen" variant="tonal" :to="`/artikel/${post.id}`" />
                        </v-container>
                        
                    </v-sheet>
                    
                </v-lazy>
            </v-col>
        </v-row>
    </v-container>

</template>

<style>

    .article-teaser-img {
        max-width: 400px;
        width: 100%;
        height: 100%;
        object-fit: contain;
    }
    .article-teaser-right {
        max-width: 200px;
        width: 100%;

        object-fit: contain;
    }


</style>

<script setup>

    const props = defineProps({
        limit: {
            type: Number,
            default: null
        },
        skip: {
            type: Number,
            default: 0
        }
    });

    const { data: rawPosts } = await useFetch('/api/posts'); // id, created_at, title, text, teaser_img, img[]

    const posts = computed(() => {
        const sorted = [...(rawPosts.value ?? [])].sort(
            (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        const sliced = sorted.slice(props.skip);
        return props.limit ? sliced.slice(0, props.limit) : sliced;
    });

</script>