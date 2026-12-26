<template>
    <!-- $event ist platzhalter für was auch immer der hoschschickt, hier false, wird getriggert bei z.B. klicken von esc oder klicken außerhalb-->
    <v-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)" width="800">
        <v-card max-width="800" :title="post?.title" text="Hier kannst du den Artikel nach Belieben bearbeiten.">
            <v-form ref="editForm" class="pa-6" @submit.prevent="confirmUpdate">
                <v-text-field v-model="newTitle" label="Titel" :rules="textRules" required />
                <v-textarea v-model="newDesc" label="Beschreibung" :rules="textRules" required />
                <v-menu v-model="archiveDateMenuOpen" :close-on-content-click="false">
                    <template #activator="{ props }">
                        <v-text-field
                            v-bind="props"
                            :model-value="formatDateForDisplay(archiveDate)"
                            label="Archivierungsdatum"
                            prepend-icon="$calendar"
                            readonly
                            clearable
                            @click:clear="archiveDate = null"
                        />
                    </template>
                    <v-date-picker
                        :model-value="archiveDate"
                        color="primary"
                        @update:model-value="setArchiveDate"
                    />
                </v-menu>
                <span class="d-block ml-10 pt-0">
                    Beim Ablauf dieses Datums wird der Beitrag in das Archiv verschoben.
                </span>

                <h3 class="mb-2">Aktuelle Galerie</h3>
                <p v-if="!galleryUrls.length" class="mb-2 ml-10">Für diesen Artikel sind noch keine Galerie-Dateien gespeichert.</p>
                <v-row v-else class="mb-4">
                    <v-col v-for="(url, index) in galleryUrls" :key="url" cols="6" sm="4">
                        <video
                            v-if="isVideoUrl(url)"
                            :src="url"
                            controls
                            preload="metadata"
                            class="media-preview"
                        />
                        <v-img v-else :src="url" :alt="`Galeriebild ${index + 1}`" height="140" cover />
                    </v-col>
                </v-row>

                <v-file-input
                    v-model="galleryFiles"
                    label="Fotos/Videos zur Galerie hinzufügen"
                    accept="image/*,video/*"
                    multiple
                    />

                <v-row class="mt-2" align="stretch">
                    <v-col cols="12" sm="6" class="d-flex flex-column">
                        <h3 class="media-heading">Aktuelles Vorschaubild</h3>
                        <div class="media-preview-box">
                            <v-img
                                v-if="post?.teaser_img"
                                :src="post.teaser_img"
                                alt="Aktuelles Vorschaubild"
                                height="140"
                                contain
                            />
                            <p v-else class="mb-0">Kein Vorschaubild gespeichert.</p>
                        </div>
                        <v-file-input
                            v-model="teaserImage"
                            label="Vorschaubild ersetzen"
                            accept="image/*"
                            density="compact"
                            hide-details
                            class="media-input"
                        />
                    </v-col>
                    <v-col cols="12" sm="6" class="d-flex flex-column">
                        <h3 class="media-heading">Aktueller QR-Code</h3>
                        <div class="media-preview-box">
                            <v-img
                                v-if="post?.teaser_right"
                                :src="post.teaser_right"
                                alt="Aktueller QR-Code"
                                height="140"
                                contain
                            />
                            <p v-else class="mb-0">Kein QR-Code gespeichert.</p>
                        </div>
                        <v-file-input
                            v-model="teaserRightImage"
                            label="QR-Code ersetzen"
                            accept="image/*"
                            density="compact"
                            hide-details
                            class="media-input"
                        />
                    </v-col>
                </v-row>
                <p class="text-medium-emphasis">Neue Galerie-Dateien werden hinzugefügt. Vorhandene Dateien bleiben erhalten.</p>

                <v-card-actions class="justify-end pa-0 pt-4">
                    <v-btn color="primary" variant="text" type="button" :disabled="loading" @click="emit('update:modelValue', false)">Abbrechen</v-btn>
                    <v-btn color="primary" variant="elevated" type="submit" :loading="loading" :disabled="loading">Bearbeiten bestätigen</v-btn>
                </v-card-actions>
            </v-form>
        </v-card>

    </v-dialog>


</template>

<script setup>
    import { formatDateForDisplay, toDateOnly, toLocalDate } from '~/utils/datePicker'

    const props = defineProps ({
        modelValue: Boolean,
        post: {
            type: Object,
            default: null
        },
        loading: Boolean
    })

    // legt dest, welche emits in den parent geschickt werden
    const emit = defineEmits(['update:modelValue', 'confirm'])

    const newTitle = ref('');
    const newDesc = ref('');
    const archiveDate = ref(null)
    const archiveDateMenuOpen = ref(false)
    const editForm = ref(null)
    const galleryFiles = ref([])
    const teaserImage = ref(null)
    const teaserRightImage = ref(null)
    const textRules = [value => !!value?.trim() || 'Bitte fülle dieses Feld aus.']
    const galleryUrls = computed(() => Array.isArray(props.post?.img) ? props.post.img : [])

    function isVideoUrl(url) {
        return /\.(mp4|webm|ogv|ogg|mov|m4v)(?:[?#].*)?$/i.test(url)
    }

    watch(() => props.post, (post) => {
        newTitle.value = post?.title ?? ''
        newDesc.value = post?.text ?? ''
        archiveDate.value = toLocalDate(post?.event_date)
        galleryFiles.value = []
        teaserImage.value = null
        teaserRightImage.value = null
    }, { immediate: true })

    function setArchiveDate(value) {
        archiveDate.value = toLocalDate(value)
        archiveDateMenuOpen.value = false
    }

    async function confirmUpdate() {
        const { valid } = await editForm.value.validate()
        if (!valid) return

        emit('confirm', {
            title: newTitle.value.trim(),
            description: newDesc.value.trim(),
            event_date: toDateOnly(archiveDate.value),
            img: galleryUrls.value,
            galleryFiles: Array.isArray(galleryFiles.value) ? galleryFiles.value : [],
            teaser_img: props.post?.teaser_img ?? null,
            teaser_right: props.post?.teaser_right ?? null,
            teaserImage: teaserImage.value,
            teaserRightImage: teaserRightImage.value
        })
    }


</script>

<style scoped>
.media-heading {
    min-height: 3rem;
}

.media-preview-box {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 160px;
}

.media-preview-box :deep(.v-img) {
    width: 100%;
}

.media-input {
    margin-top: auto;
}

.media-preview {
    width: 100%;
    height: 140px;
    object-fit: contain;
}
</style>