<template>
    <div>
        <ClientOnly>
            <v-carousel @vue:mounted="isHydrated = true" hide-delimiters show-arrows="hover" height="430" cycle>
                <v-carousel-item
                    v-for="image in carouselSlides"
                    :key="image.path"
                    :src="image.url"
                    alt="Karussell-Foto, welches den Chor abbildet"
                    cover
                />
            </v-carousel>
        </ClientOnly>

        <!-- Fallback (server-rendered LCP) -->
        <img v-if="!isHydrated"
            :src="firstCarouselImage"
            alt="Karussell-Foto, welches den Chor abbildet"
            fetchpriority="high"
            class="hero-lcp"
        />
    </div>
</template>

<script setup>
const defaultCarouselSlides = [
    { path: 'fallback-banner2', url: '/images/webp/banner2-1.webp' },
    { path: 'fallback-banner3', url: '/images/webp/banner3-1.webp' },
    { path: 'fallback-banner4', url: '/images/webp/banner4-1.webp' },
    { path: 'fallback-banner5', url: '/images/webp/banner5-1.webp' },
    { path: 'fallback-banner6', url: '/images/webp/banner6-1.webp' }
]

const { data: carouselImages, error: carouselImagesError } = await useFetch('/api/carousel-images')
const carouselSlides = computed(() => carouselImages.value?.length ? carouselImages.value : defaultCarouselSlides)
const firstCarouselImage = computed(() => carouselSlides.value[0]?.url ?? defaultCarouselSlides[0].url)
const isHydrated = ref(false)

watch(carouselImagesError, (error) => {
    if (error) console.error('Die Startseitenbilder konnten nicht geladen werden; verwende die Standardbilder.', error)
}, { immediate: true })
</script>

<style>
    .hero-lcp {
        width: 100%;
        height: 430px;
        object-fit: cover;
        display: block;
    }
</style>