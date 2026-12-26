<template>
    <v-container class="pt-16" v-if="post">
        <h1>{{ post?.title }}</h1>
        <p>{{ post?.text }}</p>
        <v-carousel v-if="galleryMedia.length" class="pt-8 pb-16" hide-delimiters>
            <v-carousel-item v-for="(url, index) in galleryMedia" :key="url">
                <video
                    v-if="isVideoUrl(url)"
                    :src="url"
                    controls
                    playsinline
                    preload="metadata"
                    class="gallery-video"
                />
                <v-img v-else cover :alt="`Foto von Veranstaltung ${index + 1}`" :src="url" />
            </v-carousel-item>
        </v-carousel>
    </v-container>

    <v-container class="pt-16" v-else>
        <h1>Lade Artikel...</h1>
    </v-container>

</template>

<script setup>
    const route = useRoute();

    const { data: post, pending, error } = useFetch(`/api/posts/${route.params.id}`)
    const galleryMedia = computed(() => Array.isArray(post.value?.img) ? post.value.img : [])

    function isVideoUrl(url) {
        return /\.(mp4|webm|ogv|ogg|mov|m4v)(?:[?#].*)?$/i.test(url)
    }

</script>

<style scoped>
.gallery-video {
    width: 100%;
    height: 100%;
    object-fit: contain;
}
</style>