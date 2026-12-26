<template>
    <v-container class="pt-16">
        <template v-if="!clientReady || !authReady">
            <v-progress-circular indeterminate color="primary" />
        </template>

        <template v-else-if="!authUser">
            <h1>Admin-Anmeldung</h1>
            <p class="pt-4">Bitte melde dich mit deinem Admin-Konto an, um Artikel zu verwalten.</p>
            <v-form class="pt-8" @submit.prevent="login">
                <v-text-field
                    v-model="email"
                    label="E-Mail"
                    type="email"
                    autocomplete="username"
                    required
                />
                <v-text-field
                    v-model="password"
                    label="Passwort"
                    type="password"
                    autocomplete="current-password"
                    required
                />
                <v-alert v-if="loginError" type="error" class="mb-4">{{ loginError }}</v-alert>
                <v-btn color="primary" type="submit" :loading="isLoggingIn">Anmelden</v-btn>
            </v-form>
        </template>

        <template v-else>
        <div class="d-flex justify-space-between align-center flex-wrap ga-4">
        <h1>Admin-Seite</h1>
        <v-btn variant="outlined" @click="logout">Abmelden</v-btn>
        </div>
        <p class="pt-4">Hi! Das hier ist das "Kontrollzentrum" der Lett's Sing-Webseite. Hier kannst du die Artikel und ihre Bildergalerien verwalten oder Einträge des Vorstands oder des Bilderkarussells der Startseite bearbeiten.</p>
 

        <v-snackbar
            v-model="feedbackSnackbarOpen"
            :color="feedbackType"
            :timeout="5000"
            location="top"
            role="status"
        >
            {{ feedback }}
        </v-snackbar>

        <v-expansion-panels class="mt-8">
            <v-expansion-panel title="Beiträge verwalten">
                <v-expansion-panel-text>
        <h2 class="pt-12">Neuen Blog-Artikel erstellen</h2>
        <p class="pt-4">Hier wählst du zunächst einen passenden <b>Titel</b> für den Artikel und schreibst dann in der <b>Beschreibung</b> auf, was passiert ist oder was passieren wird...
            Du solltest außerdem für jeden Artikel ein <b>Vorschaubild</b> auswählen, welches dann auf der Homepage als Erstes (neben dem Titel) angezeigt wird. Wähle etwas, was das Event gut repräsentiert! Außerdem kann optional ein Bild eines QR-Codes zum Ticketkauf hinzugefügt werden.
            Im Anschluss können in der <b>Bildergalerie</b> noch weitere Fotos oder Videos des Events hinzugefügt werden.</p>


            <!-- @submit.prevent verhindert das automatische handling bei click auf submit (senden an /post (bzw. /action, was wir hier eh nicht angegeben haben)
                sowie neuladen des Browsers). Stattdessen wird unsere Funktion unten aufgerufen und so über JS mit der Api kommuniziert-->
        <v-form ref="createForm" class="pt-8" @submit.prevent="uploadPost">
            <v-container class="pr-0 pl-0">
                <v-row>
                    <v-col cols="12">
                        <v-text-field
                        variant="solo"
                        v-model="title"
                        :rules="textRules"
                        label="Titel"
                        required>       
                        </v-text-field>
                    </v-col>
                    <v-col cols="12">
                        <v-textarea
                        variant="solo"
                        v-model="description"
                        :rules="textRules"
                        label="Beschreibung"
                        required>       
                        </v-textarea>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-menu v-model="archiveDateMenuOpen" :close-on-content-click="true">
                            <template #activator="{ props }">
                                <v-text-field
                                    v-bind="props"
                                    v-model="archiveDateInput"
                                    variant="solo"
                                    label="Archivierungsdatum"
                                    placeholder="TT.MM.JJJJ"
                                    prepend-icon="$calendar"
                                    clearable
                                    :rules="[validateArchiveDate]"
                                    @update:model-value="updateArchiveDateInput"
                                />
                            </template>
                            <v-date-picker
                                :model-value="archiveDate"
                                color="primary"
                                @update:model-value="setArchiveDate"
                            />
                        </v-menu>
                        <span class="d-block ml-10 pb-2 pt-0">
                            Beim Ablauf dieses Datums wird der Beitrag in das Archiv verschoben.
                        </span>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-file-input
                        variant="solo"
                        v-model="teaser_img"
                        accept="image/*"
                        label="Vorschaubild">
                        </v-file-input>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-file-input
                        variant="solo"
                        v-model="img"
                        multiple
                        accept="image/*,video/*"
                        label="Bildergalerie">       
                        </v-file-input>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-file-input
                        variant="solo"
                        v-model="teaser_right"
                        accept="image/*"
                        label="QR-Code / rechtes Vorschaubild">
                        </v-file-input>
                    </v-col>
                    <v-col class="d-flex justify-end">
                        <v-btn color="primary" type="submit" :loading="isUploading" :disabled="isUploading">Hochladen</v-btn>
                    </v-col>
                </v-row>
            </v-container>

        </v-form>


        <h2 class="pt-12">Blog-Artikel bearbeiten oder löschen</h2>
        <v-container class=" pl-0 pr-0 pb-16">
            <v-row>
                <v-col v-for="post in posts"
                :key="post.id"
                cols="12"
                sm="12">
                    <v-sheet class="d-flex ga-4 justify-center ">
                        <v-img cover :src="post.teaser_img || '/images/placeholder.png'" aspect-ratio="1/1" width="400px"></v-img>
                        <v-container class="d-flex flex-column ga-4 align-start">
                            <h2>{{ post.title }}</h2>
                            <p> {{ post.text.length > 400 ? post.text.slice(0, 400) + "..." : post.text }} </p>
                            <p v-if="post.event_date">Archivierungsdatum: {{ formatStoredDate(post.event_date) }}</p>
                            <v-img
                                v-if="post.teaser_right"
                                :src="post.teaser_right"
                                alt="Gespeicherter QR-Code"
                                max-width="120"
                                max-height="120"
                            />
                            <p>{{ Array.isArray(post.img) ? post.img.length : 0 }} Galerie-Dateien gespeichert</p>


                            <!-- : (short for v-bind) ist nicht nur für dynamische werte, sondern auch, um vue zu sagen, dass es sich um einen
                                    JS-Ausdruck und nicht um einen String handelt!! -->
                            <Button text="Bearbeiten" @click="openEditDialog(post)" />
                            <Button color="error" text="Löschen" @click="openDeleteDialog(post)" />


                            
                        </v-container>
                        
                    </v-sheet>
                    
                </v-col>
            </v-row>

            <!-- dialog außerhalb der schleife, weil sonst pro post 1 dialog gerendert wird und wir für jeden dann 1 v-model brauchen... so nur eins insgesamt -->
            <!-- vom child emittetes "confirm" event wird hier aufgefangen und post löschen getriggert-->
            <DialogDeletePost v-model="isDeleteDialogOpen" :post="selectedPost" @confirm="deletePost(selectedPost.id)"/>

            <!-- ggf später einfach ganzes objekt übergeben, um bilder zu ändern -->
            <DialogUpdatePost
                v-model="isUpdateDialogOpen"
                :post="selectedPost"
                :loading="isUpdating"
                @confirm="updatePost(selectedPost.id, $event)"
            />

            


        </v-container>
                </v-expansion-panel-text>
            </v-expansion-panel>

            <v-expansion-panel title="Über uns: Vorstand und Bilder bearbeiten">
                <v-expansion-panel-text>
                    <p class="mb-4">Hier kannst du Namen, Rollen und Bilder der Vorstandsmitglieder sowie die Gruppenbilder anpassen.</p>
                    <v-card variant="outlined" class="pa-4 mb-4">
                        <h3 class="mb-2">Bild/Instanz hinzufügen</h3>
                        <v-checkbox
                            v-model="newPerson.isGroup"
                            label="Gruppenfoto"
                            density="compact"
                            hide-details
                            class="mb-2"
                            @update:model-value="setNewPersonGroup"
                        />
                        <v-row dense>
                            <v-col cols="12" sm="6">
                                <v-text-field
                                    v-model="newPerson.name"
                                    label="Name"
                                    variant="solo"
                                    :disabled="newPerson.isGroup"
                                />
                            </v-col>
                            <v-col cols="12" sm="6">
                                <v-text-field
                                    v-model="newPerson.role"
                                    label="Rolle"
                                    variant="solo"
                                    :disabled="newPerson.isGroup"
                                />
                            </v-col>
                            <v-col cols="12">
                                <v-file-input
                                    v-model="newPerson.imageFile"
                                    label="Bild"
                                    accept="image/*"
                                    variant="solo"
                                    clearable
                                />
                            </v-col>
                            <v-col cols="12" class="d-flex justify-end">
                                <v-btn
                                    color="primary"
                                    :loading="isAddingPerson"
                                    :disabled="isAddingPerson || savingPersonId !== null || isDeletingPerson"
                                    @click="addPerson"
                                >
                                    Hinzufügen
                                </v-btn>
                            </v-col>
                        </v-row>
                    </v-card>
                    <v-alert v-if="peopleError" type="error" class="mb-4">
                        {{ peopleError.data?.statusMessage ?? 'Die Vorstands-Daten konnten nicht geladen werden.' }}
                    </v-alert>
                    <v-progress-circular v-else-if="!peopleData" indeterminate color="primary" />
                    <v-alert v-else-if="!editablePeople.length" type="info">
                        Es wurden keine Vorstandseinträge gefunden.
                    </v-alert>
                    <v-row v-else>
                        <v-col v-for="person in editablePeople" :key="person.id" cols="12">
                            <v-card variant="outlined" class="pa-4">
                                <v-row align="center">
                                    <v-col cols="12" sm="4" md="3">
                                        <div class="board-image-wrapper">
                                            <v-img
                                                :src="person.img || '/images/placeholder.png'"
                                                :alt="person.name || (person.isGroup ? 'Gruppenbild' : 'Vorstandsfoto')"
                                                aspect-ratio="4/3"
                                                cover
                                            />
                                        </div>
                                    </v-col>
                                    <v-col cols="12" sm="8" md="9">
                                        <v-checkbox
                                            v-model="person.isGroup"
                                            label="Gruppenfoto"
                                            density="compact"
                                            hide-details
                                            class="mb-2"
                                            @update:model-value="setPersonGroup(person, $event)"
                                        />
                                        <v-row dense>
                                            <v-col cols="12" sm="6">
                                                <v-text-field
                                                    v-model="person.name"
                                                    label="Name"
                                                    variant="solo"
                                                    :disabled="person.isGroup"
                                                />
                                            </v-col>
                                            <v-col cols="12" sm="6">
                                                <v-text-field
                                                    v-model="person.role"
                                                    label="Rolle"
                                                    variant="solo"
                                                    :disabled="person.isGroup"
                                                />
                                            </v-col>
                                        </v-row>
                                        <v-file-input
                                            v-model="person.imageFile"
                                            label="Bild ersetzen"
                                            accept="image/*"
                                            variant="solo"
                                            clearable
                                        />
                                        <v-btn
                                            color="primary"
                                            :loading="savingPersonId === person.id"
                                            :disabled="savingPersonId !== null || isAddingPerson || isDeletingPerson"
                                            @click="savePerson(person)"
                                        >
                                            Änderungen speichern
                                        </v-btn>
                                        <v-btn
                                            v-if="person.img"
                                            color="error"
                                            variant="text"
                                            :disabled="savingPersonId !== null || isAddingPerson || isDeletingPerson"
                                            @click="openPersonImageDeleteDialog(person)"
                                        >
                                            Bild entfernen
                                        </v-btn>
                                        <v-btn
                                            color="error"
                                            variant="text"
                                            :disabled="isDeletingPerson || savingPersonId !== null || isAddingPerson"
                                            @click="openPersonDeleteDialog(person)"
                                        >
                                            Eintrag entfernen
                                        </v-btn>
                                    </v-col>
                                </v-row>
                            </v-card>
                        </v-col>
                    </v-row>
                    <v-dialog v-model="isPersonDeleteDialogOpen" max-width="500" persistent>
                        <v-card :title="pendingPersonAction === 'image' ? 'Bild entfernen?' : 'Eintrag entfernen?'">
                            <v-card-text v-if="pendingPersonAction === 'image'">
                                Das Bild wird dauerhaft aus dem Eintrag entfernt. Der Vorstandseintrag bleibt bestehen.
                            </v-card-text>
                            <v-card-text v-else>
                                Soll dieser Eintrag wirklich vollständig entfernt werden? Das Bild wird ebenfalls aus dem Storage gelöscht.
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer />
                                <v-btn
                                    variant="text"
                                    :disabled="isDeletingPerson || savingPersonId !== null"
                                    @click="closePersonDeleteDialog"
                                >
                                    Abbrechen
                                </v-btn>
                                <v-btn
                                    color="error"
                                    variant="elevated"
                                    :loading="pendingPersonAction === 'image' ? savingPersonId === personPendingDeletion?.id : isDeletingPerson"
                                    :disabled="isDeletingPerson || (pendingPersonAction === 'image' && savingPersonId !== null)"
                                    @click="confirmPersonAction"
                                >
                                    {{ pendingPersonAction === 'image' ? 'Bild entfernen' : 'Eintrag entfernen' }}
                                </v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-expansion-panel-text>
            </v-expansion-panel>

            <v-expansion-panel title="Home: Karussellbilder verwalten">
                <v-expansion-panel-text>
                    <p class="mb-4">Hier kannst du Bilder des Karussells auf der Startseite (die rotierenden Bilder oben) hinzufügen, ersetzen und entfernen. Ziehe Karten an die gewünschte Stelle, um die Reihenfolge zu ändern.</p>
                    <v-file-input
                        v-model="carouselImageFiles"
                        label="Karussellbilder hinzufügen"
                        accept="image/*"
                        multiple
                        clearable
                        variant="solo"
                        :disabled="isUploadingCarouselImages || isDeletingCarouselImage || isOrderingCarouselImages"
                    />
                    <div class="d-flex justify-end mb-4">
                        <v-btn
                            color="primary"
                            :loading="isUploadingCarouselImages"
                            :disabled="isUploadingCarouselImages || isDeletingCarouselImage || isOrderingCarouselImages || !carouselImageFiles?.length"
                            @click="uploadCarouselImages"
                        >
                            Hochladen
                        </v-btn>
                    </div>
                    <v-alert v-if="carouselImagesError" type="error" class="mb-4">
                        {{ carouselImagesError.data?.statusMessage ?? 'Die Karussellbilder konnten nicht geladen werden.' }}
                        Für die Anzeige muss der Bucket das Auflisten der Objekte erlauben.
                    </v-alert>
                    <v-progress-circular v-else-if="!carouselImagesData" indeterminate color="primary" />
                    <v-alert v-else-if="!carouselImagesData.length" type="info" class="mb-4">
                        Im Karussell wurden keine Bilder gefunden.
                    </v-alert>
                    <v-row v-else>
                        <v-col
                            v-for="image in carouselImagesData"
                            :key="image.path"
                            cols="12"
                            sm="6"
                            md="4"
                            class="carousel-order-item"
                            :class="{
                                'carousel-order-item--dragging': draggedCarouselImagePath === image.path,
                                'carousel-order-item--drop-target': draggedOverCarouselImagePath === image.path
                            }"
                            :draggable="!isUploadingCarouselImages && !isDeletingCarouselImage && !isOrderingCarouselImages"
                            @dragstart="startCarouselImageDrag(image, $event)"
                            @dragover.prevent="draggedOverCarouselImagePath = image.path"
                            @dragleave="clearCarouselDropTarget(image.path)"
                            @drop.prevent="dropCarouselImage(image)"
                            @dragend="clearCarouselDrag"
                        >
                            <v-card variant="outlined">
                                <v-img
                                    :src="image.url"
                                    :alt="`Startseitenbild ${image.path}`"
                                    :aspect-ratio="carouselPreviewAspectRatio"
                                    cover
                                />
                                <v-card-text class="pb-0 text-truncate">{{ image.path }}</v-card-text>
                                <v-card-text class="pt-2">
                                    <v-file-input
                                        v-model="carouselReplacementFiles[image.path]"
                                        label="Bild ersetzen"
                                        accept="image/*"
                                        density="compact"
                                        hide-details
                                        clearable
                                        :disabled="isUploadingCarouselImages || isDeletingCarouselImage || isOrderingCarouselImages"
                                    />
                                </v-card-text>
                                <v-card-actions>
                                    <v-spacer />
                                    <v-btn
                                        color="primary"
                                        variant="text"
                                        :loading="replacingCarouselImagePath === image.path"
                                        :disabled="isUploadingCarouselImages || isDeletingCarouselImage || isOrderingCarouselImages || !getCarouselReplacementFile(image.path)"
                                        @click="replaceCarouselImage(image)"
                                    >
                                        Ersetzen
                                    </v-btn>
                                    <v-btn
                                        color="error"
                                        variant="text"
                                        :disabled="isUploadingCarouselImages || isDeletingCarouselImage || isOrderingCarouselImages"
                                        @click="openCarouselImageDeleteDialog(image)"
                                    >
                                        Löschen
                                    </v-btn>
                                </v-card-actions>
                            </v-card>
                        </v-col>
                    </v-row>
                    <v-dialog v-model="isCarouselImageDeleteDialogOpen" max-width="500" persistent>
                        <v-card title="Karussellbild löschen?">
                            <v-card-text>
                                Das Bild wird dauerhaft aus dem Karussell entfernt.
                            </v-card-text>
                            <v-card-actions>
                                <v-spacer />
                                <v-btn
                                    variant="text"
                                    :disabled="isDeletingCarouselImage"
                                    @click="closeCarouselImageDeleteDialog"
                                >
                                    Abbrechen
                                </v-btn>
                                <v-btn
                                    color="error"
                                    variant="elevated"
                                    :loading="isDeletingCarouselImage"
                                    :disabled="isDeletingCarouselImage"
                                    @click="deleteCarouselImage"
                                >
                                    Löschen
                                </v-btn>
                            </v-card-actions>
                        </v-card>
                    </v-dialog>
                </v-expansion-panel-text>
            </v-expansion-panel>
        </v-expansion-panels>
        </template>


    </v-container>

</template>


<script setup>
    import { formatDateForDisplay, formatStoredDate, toDateOnly, toLocalDate } from '~/utils/datePicker'

    const { $supabase } = useNuxtApp()
    const runtimeConfig = useRuntimeConfig()
    const authUser = useState('supabase-user')
    const authReady = useState('supabase-auth-ready')
    const authLoadError = useState('supabase-auth-error')
    const clientReady = ref(false)
    const carouselPreviewAspectRatio = ref(16 / 9)
    const email = ref('')
    const password = ref('')
    const loginError = ref('')
    const isLoggingIn = ref(false)

    onMounted(() => {
        clientReady.value = true
        updateCarouselPreviewAspectRatio()
        window.addEventListener('resize', updateCarouselPreviewAspectRatio)
    })

    onBeforeUnmount(() => {
        window.removeEventListener('resize', updateCarouselPreviewAspectRatio)
    })

    function updateCarouselPreviewAspectRatio() {
        carouselPreviewAspectRatio.value = document.documentElement.clientWidth / 430
    }

    // upload logic
    const createForm = ref(null)
    const isUploading = ref(false)
    const isUpdating = ref(false)
    const feedback = ref('')
    const feedbackType = ref('success')
    const feedbackSnackbarOpen = computed({
        get: () => Boolean(feedback.value),
        set: isOpen => {
            if (!isOpen) feedback.value = ''
        }
    })

    const title = ref('')
    const description = ref('')
    const archiveDate = ref(null)
    const archiveDateInput = ref('')
    const archiveDateMenuOpen = ref(false)
    const teaser_img = ref(null)
    const teaser_right = ref(null)
    const img = ref([])
    const imageBucket = 'images'
    const teaserBucket = 'teasers'

    const textRules = [
        value => !!value?.trim() || 'Bitte fülle dieses Feld aus.'
    ]

    watch(authLoadError, (error) => {
        if (error) loginError.value = error
    }, { immediate: true })

    async function login() {
        if (isLoggingIn.value) return

        isLoggingIn.value = true
        loginError.value = ''
        const { error } = await $supabase.auth.signInWithPassword({
            email: email.value,
            password: password.value
        })
        if (error) loginError.value = 'Anmeldung fehlgeschlagen. Bitte überprüfe E-Mail und Passwort.'
        password.value = ''
        isLoggingIn.value = false
    }

    async function logout() {
        const { error } = await $supabase.auth.signOut()
        if (error) {
            feedbackType.value = 'error'
            feedback.value = 'Abmelden fehlgeschlagen. Bitte versuche es erneut.'
        }
    }

    async function authHeaders() {
        const { data, error } = await $supabase.auth.getSession()
        if (error) throw error
        if (!data.session) throw new Error('Deine Anmeldung ist abgelaufen. Bitte melde dich erneut an.')
        return { Authorization: `Bearer ${data.session.access_token}` }
    }

    async function uploadPost() {
        if (isUploading.value) return

        const { valid } = await createForm.value.validate()
        if (!valid) return

        isUploading.value = true
        feedback.value = ''
        const uploadedFiles = []

        try {
            const galleryUrls = await uploadFiles(imageBucket, '', img.value ?? [], uploadedFiles)
            const teaserUrl = teaser_img.value
                ? await uploadFile(teaserBucket, 'teaser_img', teaser_img.value, uploadedFiles)
                : null
            const teaserRightUrl = teaser_right.value
                ? await uploadFile(teaserBucket, 'teaser_right', teaser_right.value, uploadedFiles)
                : null

            const post = await $fetch('/api/posts', {
                method: 'POST',
                headers: await authHeaders(),
                body: {
                    title: title.value,
                    description: description.value,
                    event_date: toDateOnly(archiveDate.value),
                    img: galleryUrls,
                    teaser_img: teaserUrl,
                    teaser_right: teaserRightUrl
                }
            })
            posts.value = [post, ...(posts.value ?? [])]
            title.value = ''
            description.value = ''
            archiveDate.value = null
            archiveDateInput.value = ''
            teaser_img.value = null
            teaser_right.value = null
            img.value = []
            createForm.value.resetValidation()
            feedbackType.value = 'success'
            feedback.value = 'Der Artikel wurde erfolgreich erstellt.'
        }
        catch (error) {
            await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Hochladen des Posts: ', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? error?.message ?? 'Der Artikel konnte nicht erstellt werden.'
        } finally {
            isUploading.value = false
        }
    }

    function setArchiveDate(value) {
        archiveDate.value = toLocalDate(value)
        archiveDateInput.value = formatDateForDisplay(archiveDate.value)
        archiveDateMenuOpen.value = false
    }

    function updateArchiveDateInput(value) {
        const input = value?.trim() ?? ''
        archiveDateInput.value = input
        archiveDate.value = input ? parseArchiveDate(input) : null
    }

    function validateArchiveDate(value) {
        return !value || parseArchiveDate(value) !== null || 'Bitte gib das Datum als TT.MM.JJJJ ein.'
    }

    function parseArchiveDate(value) {
        const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value?.trim() ?? '')
        if (!match) return null
        return toLocalDate(`${match[3]}-${match[2]}-${match[1]}`)
    }

    async function uploadFiles(bucket, folder, files, uploadedFiles) {
        const urls = []
        for (const file of files) {
            urls.push(await uploadFile(bucket, folder, file, uploadedFiles))
        }
        return urls
    }

    function isImageFile(file) {
        return file.type.startsWith('image/') ||
            /\.(avif|bmp|gif|jpe?g|png|svg|tiff?|webp)$/i.test(file.name)
    }

    async function uploadFile(bucket, folder, file, uploadedFiles) {
        const fileToUpload = isImageFile(file)
            ? await convertImageToWebp(file)
            : file
        const year = new Date().getFullYear()
        const safeName = fileToUpload.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'upload'
        const path = [folder, year, `${crypto.randomUUID()}-${safeName}`].filter(Boolean).join('/')
        const storage = $supabase.storage.from(bucket)
        const { error } = await storage.upload(path, fileToUpload, {
            contentType: fileToUpload.type || 'application/octet-stream',
            upsert: false
        })

        if (error) throw error

        uploadedFiles.push({ bucket, path })
        return storage.getPublicUrl(path).data.publicUrl
    }

    async function convertImageToWebp(file) {
        let bitmap
        try {
            bitmap = await createImageBitmap(file)
            const canvas = document.createElement('canvas')
            canvas.width = bitmap.width
            canvas.height = bitmap.height

            const context = canvas.getContext('2d')
            if (!context) throw new Error('Das Bild konnte nicht verarbeitet werden.')
            context.drawImage(bitmap, 0, 0)

            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.82))
            if (!blob || blob.type !== 'image/webp') {
                throw new Error('Dein Browser konnte das Bild nicht in WebP umwandeln.')
            }

            const baseName = file.name.replace(/\.[^.]+$/, '') || 'bild'
            return new File([blob], `${baseName}.webp`, {
                type: 'image/webp',
                lastModified: file.lastModified
            })
        } finally {
            bitmap?.close()
        }
    }

    async function removeUploadedFiles(uploadedFiles) {
        const buckets = [...new Set(uploadedFiles.map(file => file.bucket))]
        for (const bucket of buckets) {
            const paths = uploadedFiles.filter(file => file.bucket === bucket).map(file => file.path)
            const { error } = await $supabase.storage.from(bucket).remove(paths)
            if (error) console.error(`Hochgeladene Dateien aus "${bucket}" konnten nicht entfernt werden:`, error)
        }
    }


    // fetch logic
    const { data: posts } = await useFetch('/api/posts');
    const { data: peopleData, error: peopleError } = await useFetch('/api/people')
    const {
        data: carouselImagesData,
        error: carouselImagesError,
        refresh: refreshCarouselImages
    } = await useFetch('/api/carousel-images')
    const editablePeople = ref([])
    const savingPersonId = ref(null)
    const personPendingDeletion = ref(null)
    const pendingPersonAction = ref('entry')
    const isPersonDeleteDialogOpen = ref(false)
    const isDeletingPerson = ref(false)
    const newPerson = ref({ name: '', role: '', isGroup: false, imageFile: null })
    const isAddingPerson = ref(false)
    const carouselImageFiles = ref([])
    const isUploadingCarouselImages = ref(false)
    const carouselImagePendingDeletion = ref(null)
    const isCarouselImageDeleteDialogOpen = ref(false)
    const isDeletingCarouselImage = ref(false)
    const carouselReplacementFiles = ref({})
    const replacingCarouselImagePath = ref(null)
    const isOrderingCarouselImages = ref(false)
    const draggedCarouselImagePath = ref(null)
    const draggedOverCarouselImagePath = ref(null)

    watch(peopleData, (people) => {
        editablePeople.value = Array.isArray(people)
            ? people.map(person => ({ ...person, imageFile: null }))
            : []
    }, { immediate: true })

    async function uploadCarouselImages() {
        if (isUploadingCarouselImages.value || isDeletingCarouselImage.value || isOrderingCarouselImages.value) return
        const files = Array.isArray(carouselImageFiles.value)
            ? carouselImageFiles.value
            : [carouselImageFiles.value].filter(Boolean)
        if (!files.length) return
        if (files.some(file => !isImageFile(file))) {
            feedbackType.value = 'error'
            feedback.value = 'Bitte wähle ausschließlich Bilddateien für das Startseitenkarussell aus.'
            return
        }

        isUploadingCarouselImages.value = true
        const uploadedFiles = []
        try {
            await uploadFiles('carousel_images', '', files, uploadedFiles)
            carouselImageFiles.value = []
            let refreshFailed = false
            try {
                await refreshCarouselImages()
            } catch (error) {
                console.error('Die Karussellliste konnte nach dem Hochladen nicht aktualisiert werden:', error)
                refreshFailed = true
            }
            if (refreshFailed || carouselImagesError.value) {
                feedbackType.value = 'warning'
                feedback.value = 'Die Bilder wurden hochgeladen, aber die Karussellliste konnte nicht aktualisiert werden.'
            } else {
                const uploadedPaths = new Set(uploadedFiles.map(file => file.path))
                const currentImages = carouselImagesData.value ?? []
                const newImages = currentImages.filter(image => uploadedPaths.has(image.path))
                const existingImages = currentImages.filter(image => !uploadedPaths.has(image.path))
                if (newImages.length !== uploadedFiles.length) {
                    feedbackType.value = 'warning'
                    feedback.value = 'Die Bilder wurden hochgeladen, aber die Karussellliste enthält nicht alle neuen Bilder.'
                } else {
                    const orderSaved = await saveCarouselImageOrder([...existingImages, ...newImages], true)
                    if (orderSaved) {
                        feedbackType.value = 'success'
                        feedback.value = 'Die Karussellbilder wurden hochgeladen.'
                    } else {
                        feedbackType.value = 'warning'
                        feedback.value = 'Die Bilder wurden hochgeladen, aber ihre Position konnte nicht gespeichert werden. Prüfe die Storage-UPDATE-Policy.'
                    }
                }
            }
        } catch (error) {
            await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Hochladen der Startseitenbilder:', error)
            feedbackType.value = 'error'
            feedback.value = error?.message ?? 'Die Karussellbilder konnten nicht hochgeladen werden.'
        } finally {
            isUploadingCarouselImages.value = false
        }
    }

    function getCarouselReplacementFile(path) {
        const selected = carouselReplacementFiles.value[path]
        return Array.isArray(selected) ? selected[0] : selected
    }

    function openCarouselImageDeleteDialog(image) {
        carouselImagePendingDeletion.value = image
        isCarouselImageDeleteDialogOpen.value = true
    }

    function closeCarouselImageDeleteDialog() {
        if (isDeletingCarouselImage.value) return
        isCarouselImageDeleteDialogOpen.value = false
        carouselImagePendingDeletion.value = null
    }

    function startCarouselImageDrag(image, event) {
        if (isUploadingCarouselImages.value || isDeletingCarouselImage.value || isOrderingCarouselImages.value) {
            event.preventDefault()
            return
        }

        draggedCarouselImagePath.value = image.path
        event.dataTransfer?.setData('text/plain', image.path)
        if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
    }

    function clearCarouselDropTarget(path) {
        if (draggedOverCarouselImagePath.value === path) draggedOverCarouselImagePath.value = null
    }

    function clearCarouselDrag() {
        draggedCarouselImagePath.value = null
        draggedOverCarouselImagePath.value = null
    }

    async function dropCarouselImage(targetImage) {
        const sourcePath = draggedCarouselImagePath.value
        const currentImages = carouselImagesData.value ?? []
        const sourceIndex = currentImages.findIndex(image => image.path === sourcePath)
        const targetIndex = currentImages.findIndex(image => image.path === targetImage.path)
        if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) {
            clearCarouselDrag()
            return
        }

        const reorderedImages = [...currentImages]
        const [movedImage] = reorderedImages.splice(sourceIndex, 1)
        reorderedImages.splice(targetIndex, 0, movedImage)
        await saveCarouselImageOrder(reorderedImages)
        clearCarouselDrag()
    }

    async function saveCarouselImageOrder(images, allowUploadInProgress = false) {
        if (
            isOrderingCarouselImages.value ||
            (isUploadingCarouselImages.value && !allowUploadInProgress) ||
            isDeletingCarouselImage.value
        ) return false

        isOrderingCarouselImages.value = true
        const storage = $supabase.storage.from('carousel_images')
        const reorderedImages = images.map(image => ({ ...image }))
        const movedObjects = []
        carouselImagesData.value = reorderedImages

        try {
            for (let index = 0; index < reorderedImages.length; index++) {
                const image = reorderedImages[index]
                const fileName = image.path.split('/').pop() ?? ''
                const extension = fileName.match(/\.[a-z0-9]+$/i)?.[0] ?? ''
                const newPath = `${String(index + 1).padStart(2, '0')}-${crypto.randomUUID()}${extension}`
                const { error } = await storage.move(image.path, newPath)
                if (error) throw error

                movedObjects.push({ from: image.path, to: newPath })
                image.path = newPath
                image.url = storage.getPublicUrl(newPath).data.publicUrl
                carouselImagesData.value = [...reorderedImages]
            }

            feedbackType.value = 'success'
            feedback.value = 'Die Reihenfolge der Karussellbilder wurde gespeichert.'
        } catch (error) {
            console.error('Die Reihenfolge der Karussellbilder konnte nicht gespeichert werden:', error)
            for (const movedObject of movedObjects.reverse()) {
                try {
                    const { error: rollbackError } = await storage.move(movedObject.to, movedObject.from)
                    if (rollbackError) {
                        console.error('Ein Karussellbild konnte nach einem Sortierfehler nicht zurückverschoben werden:', rollbackError)
                    }
                } catch (rollbackError) {
                    console.error('Ein Karussellbild konnte nach einem Sortierfehler nicht zurückverschoben werden:', rollbackError)
                }
            }

            try {
                await refreshCarouselImages()
            } catch (refreshError) {
                console.error('Die Karussellliste konnte nach einem Sortierfehler nicht neu geladen werden:', refreshError)
            }
            feedbackType.value = 'error'
            feedback.value = 'Die Reihenfolge konnte nicht gespeichert werden. Prüfe die Storage-UPDATE-Policy.'
            return false
        } finally {
            isOrderingCarouselImages.value = false
        }
        return true
    }

    async function replaceCarouselImage(image) {
        const file = getCarouselReplacementFile(image.path)
        if (!file || isUploadingCarouselImages.value || isDeletingCarouselImage.value || isOrderingCarouselImages.value) return
        if (!isImageFile(file)) {
            feedbackType.value = 'error'
            feedback.value = 'Bitte wähle eine Bilddatei als Ersatz aus.'
            return
        }

        const previousIndex = (carouselImagesData.value ?? []).findIndex(entry => entry.path === image.path)
        isUploadingCarouselImages.value = true
        replacingCarouselImagePath.value = image.path
        const uploadedFiles = []
        let oldImageRemoved = false
        try {
            await uploadFile('carousel_images', '', file, uploadedFiles)
            const { error } = await $supabase.storage.from('carousel_images').remove([image.path])
            if (error) throw error
            oldImageRemoved = true
            delete carouselReplacementFiles.value[image.path]
        } catch (error) {
            if (!oldImageRemoved) await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Ersetzen eines Startseitenbilds:', error)
            feedbackType.value = 'error'
            feedback.value = error?.message ?? 'Das Karussellbild konnte nicht ersetzt werden.'
            return
        } finally {
            if (!oldImageRemoved) {
                isUploadingCarouselImages.value = false
                replacingCarouselImagePath.value = null
            }
        }

        const replacementPath = uploadedFiles[0].path
        const orderedImages = (carouselImagesData.value ?? []).filter(entry => entry.path !== image.path)
        const replacementImage = {
            path: replacementPath,
            url: $supabase.storage.from('carousel_images').getPublicUrl(replacementPath).data.publicUrl
        }
        const targetIndex = previousIndex < 0 ? orderedImages.length : Math.min(previousIndex, orderedImages.length)
        orderedImages.splice(targetIndex, 0, replacementImage)
        const orderSaved = await saveCarouselImageOrder(orderedImages, true)
        if (orderSaved) {
            feedbackType.value = 'success'
            feedback.value = 'Das Karussellbild wurde ersetzt.'
        } else {
            feedbackType.value = 'warning'
            feedback.value = 'Das Bild wurde ersetzt, aber seine bisherige Position konnte nicht gespeichert werden.'
        }
        isUploadingCarouselImages.value = false
        replacingCarouselImagePath.value = null
    }

    async function deleteCarouselImage() {
        const image = carouselImagePendingDeletion.value
        if (!image || isDeletingCarouselImage.value || isUploadingCarouselImages.value || isOrderingCarouselImages.value) return

        isDeletingCarouselImage.value = true
        try {
            const { error } = await $supabase.storage.from('carousel_images').remove([image.path])
            if (error) throw error

            isCarouselImageDeleteDialogOpen.value = false
            carouselImagePendingDeletion.value = null
            let refreshFailed = false
            try {
                await refreshCarouselImages()
            } catch (error) {
                console.error('Die Karussellliste konnte nach dem Löschen nicht aktualisiert werden:', error)
                refreshFailed = true
            }
            if (refreshFailed || carouselImagesError.value) {
                feedbackType.value = 'warning'
                feedback.value = 'Das Bild wurde gelöscht, aber die Karussellliste konnte nicht aktualisiert werden.'
            } else {
                feedbackType.value = 'success'
                feedback.value = 'Das Karussellbild wurde gelöscht.'
            }
        } catch (error) {
            console.error('Fehler beim Löschen eines Startseitenbilds:', error)
            feedbackType.value = 'error'
            feedback.value = error?.message ?? 'Das Karussellbild konnte nicht gelöscht werden.'
        } finally {
            isDeletingCarouselImage.value = false
        }
    }

    function setPersonGroup(person, isGroup) {
        if (isGroup) {
            person.name = ''
            person.role = ''
        }
    }

    function setNewPersonGroup(isGroup) {
        if (isGroup) {
            newPerson.value.name = ''
            newPerson.value.role = ''
        }
    }

    async function addPerson() {
        if (isAddingPerson.value || savingPersonId.value !== null || isDeletingPerson.value) return

        const imageFile = Array.isArray(newPerson.value.imageFile)
            ? newPerson.value.imageFile[0]
            : newPerson.value.imageFile
        if (!imageFile) {
            feedbackType.value = 'error'
            feedback.value = 'Bitte wähle ein Bild aus.'
            return
        }
        if (!newPerson.value.isGroup && (!newPerson.value.name.trim() || !newPerson.value.role.trim())) {
            feedbackType.value = 'error'
            feedback.value = 'Bitte gib Name und Rolle an oder markiere den Eintrag als Gruppenfoto.'
            return
        }

        isAddingPerson.value = true
        feedback.value = ''
        const uploadedFiles = []

        try {
            const imageUrl = await uploadFile('people', '', imageFile, uploadedFiles)
            const createdPerson = await $fetch('/api/people', {
                method: 'POST',
                headers: await authHeaders(),
                body: {
                    img: imageUrl,
                    name: newPerson.value.isGroup ? '' : newPerson.value.name.trim(),
                    role: newPerson.value.isGroup ? '' : newPerson.value.role.trim(),
                    isGroup: newPerson.value.isGroup
                }
            })

            editablePeople.value.push({ ...createdPerson, imageFile: null })
            newPerson.value = { name: '', role: '', isGroup: false, imageFile: null }
            feedbackType.value = 'success'
            feedback.value = 'Der Eintrag wurde hinzugefügt.'
        } catch (error) {
            await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Hinzufügen eines Vorstandseintrags:', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? error?.message ?? 'Der Eintrag konnte nicht hinzugefügt werden.'
        } finally {
            isAddingPerson.value = false
        }
    }

    async function savePerson(person, removeImage = false) {
        if (savingPersonId.value !== null || isAddingPerson.value || isDeletingPerson.value) return false
        if (!person.isGroup && (!person.name?.trim() || !person.role?.trim())) {
            feedbackType.value = 'error'
            feedback.value = 'Bitte gib Name und Rolle an oder markiere den Eintrag als Gruppenfoto.'
            return false
        }

        savingPersonId.value = person.id
        feedback.value = ''
        const uploadedFiles = []

        try {
            const previousImageUrl = person.img
            const imageFile = Array.isArray(person.imageFile) ? person.imageFile[0] : person.imageFile
            let imageUrl = person.img
            if (removeImage) {
                imageUrl = null
            } else if (imageFile) {
                imageUrl = await uploadFile('people', '', imageFile, uploadedFiles)
            }
            const updatedPerson = await $fetch(`/api/people/${person.id}`, {
                method: 'PUT',
                headers: await authHeaders(),
                body: {
                    img: imageUrl,
                    name: person.isGroup ? '' : person.name,
                    role: person.isGroup ? '' : person.role,
                    isGroup: person.isGroup
                }
            })

            let previousImageDeleted = true
            if (previousImageUrl && previousImageUrl !== imageUrl) {
                previousImageDeleted = await deletePeopleStorageImage(previousImageUrl, person.id)
            }

            Object.assign(person, updatedPerson, { imageFile: null })
            feedbackType.value = previousImageDeleted ? 'success' : 'warning'
            feedback.value = previousImageDeleted
                ? removeImage
                    ? 'Das Bild wurde entfernt.'
                    : 'Die Vorstandsdaten wurden erfolgreich gespeichert.'
                : 'Die Vorstandsdaten wurden gespeichert, aber das alte Bild konnte nicht aus dem Storage gelöscht werden.'
            return true
        } catch (error) {
            await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Speichern der Vorstandsdaten:', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? error?.message ?? 'Die Vorstandsdaten konnten nicht gespeichert werden.'
            return false
        } finally {
            savingPersonId.value = null
        }
    }

    function openPersonDeleteDialog(person) {
        personPendingDeletion.value = person
        pendingPersonAction.value = 'entry'
        isPersonDeleteDialogOpen.value = true
    }

    function openPersonImageDeleteDialog(person) {
        personPendingDeletion.value = person
        pendingPersonAction.value = 'image'
        isPersonDeleteDialogOpen.value = true
    }

    function closePersonDeleteDialog() {
        if (isDeletingPerson.value || savingPersonId.value !== null) return
        isPersonDeleteDialogOpen.value = false
        personPendingDeletion.value = null
        pendingPersonAction.value = 'entry'
    }

    async function confirmPersonAction() {
        if (pendingPersonAction.value === 'image') {
            const removed = await savePerson(personPendingDeletion.value, true)
            if (removed) closePersonDeleteDialog()
            return
        }

        await deletePersonEntry()
    }

    async function deletePersonEntry() {
        const person = personPendingDeletion.value
        if (!person || isDeletingPerson.value || savingPersonId.value !== null || isAddingPerson.value) return

        isDeletingPerson.value = true
        feedback.value = ''
        try {
            const result = await $fetch(`/api/people/${person.id}`, {
                method: 'DELETE',
                headers: await authHeaders()
            })
            editablePeople.value = editablePeople.value.filter(item => item.id !== person.id)
            isPersonDeleteDialogOpen.value = false
            personPendingDeletion.value = null
            pendingPersonAction.value = 'entry'
            feedbackType.value = result.imageStillUsed
                ? 'info'
                : result.storageDeleted ? 'success' : 'warning'
            feedback.value = result.imageStillUsed
                ? 'Der Eintrag wurde entfernt. Das Bild bleibt erhalten, weil es noch von einem anderen Eintrag verwendet wird.'
                : result.storageDeleted
                    ? 'Der Eintrag und sein Bild wurden entfernt.'
                    : 'Der Eintrag wurde entfernt, aber das Bild konnte nicht aus dem Storage gelöscht werden.'
        } catch (error) {
            console.error('Fehler beim Entfernen des Vorstandseintrags:', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? error?.message ?? 'Der Eintrag konnte nicht entfernt werden.'
        } finally {
            isDeletingPerson.value = false
        }
    }

    async function deletePeopleStorageImage(imageUrl, exceptPersonId) {
        const path = getPeopleStoragePath(imageUrl)
        if (!path) {
            console.error('Das alte Bild liegt nicht in einem erkannten öffentlichen people-Bucket-Pfad:', imageUrl)
            return false
        }

        try {
            const { data: references, error: referenceError } = await $supabase
                .from('people')
                .select('id')
                .eq('img', imageUrl)
                .neq('id', exceptPersonId)
                .limit(1)
            if (referenceError) {
                console.error('Andere Verwendungen des Bildes konnten nicht geprüft werden:', referenceError)
                return false
            }
            if (references?.length) return true

            const { error } = await $supabase.storage.from('people').remove([path])
            if (error) {
                console.error('Das alte Bild konnte nicht aus dem people-Storage gelöscht werden:', error)
                return false
            }
        } catch (error) {
            console.error('Das alte Bild konnte nicht aus dem people-Storage gelöscht werden:', error)
            return false
        }

        return true
    }

    function getPeopleStoragePath(imageUrl) {
        try {
            const url = new URL(imageUrl)
            const supabaseOrigin = new URL(runtimeConfig.public.SUPABASE_URL).origin
            const prefix = '/storage/v1/object/public/people/'
            if (url.origin !== supabaseOrigin || !url.pathname.startsWith(prefix)) return null

            const path = decodeURIComponent(url.pathname.slice(prefix.length))
            return path && !path.split('/').includes('..') ? path : null
        } catch {
            return null
        }
    }


    // select post for update and delete:
    const selectedPost = ref(null);

    // update logic
    const isUpdateDialogOpen = ref(false);

    function openEditDialog(post) {
        selectedPost.value = { ...post };
        isUpdateDialogOpen.value = true;
    }    

    async function updatePost(id, postChanges) {
        if (!id || isUpdating.value) return

        isUpdating.value = true
        feedback.value = ''
        const uploadedFiles = []
        try {
            const addedGalleryUrls = await uploadFiles(imageBucket, '', postChanges.galleryFiles ?? [], uploadedFiles)
            const teaserUrl = postChanges.teaserImage
                ? await uploadFile(teaserBucket, 'teaser_img', postChanges.teaserImage, uploadedFiles)
                : postChanges.teaser_img
            const teaserRightUrl = postChanges.teaserRightImage
                ? await uploadFile(teaserBucket, 'teaser_right', postChanges.teaserRightImage, uploadedFiles)
                : postChanges.teaser_right

            const updatedPost = await $fetch(`/api/posts/${id}`, {
                method: 'PUT',
                headers: await authHeaders(),
                body: {
                    title: postChanges.title,
                    description: postChanges.description,
                    event_date: postChanges.event_date,
                    img: [...(postChanges.img ?? []), ...addedGalleryUrls],
                    teaser_img: teaserUrl,
                    teaser_right: teaserRightUrl
                }
            })
            posts.value = (posts.value ?? []).map(post => post.id === id ? updatedPost : post)
            isUpdateDialogOpen.value = false
            selectedPost.value = null
            feedbackType.value = 'success'
            feedback.value = 'Der Artikel wurde erfolgreich aktualisiert.'
        } catch (error) {
            await removeUploadedFiles(uploadedFiles)
            console.error('Fehler beim Aktualisieren des Posts: ', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? error?.message ?? 'Der Artikel konnte nicht aktualisiert werden.'
        } finally {
            isUpdating.value = false
        }
    }


    // delete logic

    const isDeleteDialogOpen = ref(false);

    function openDeleteDialog(post) {
        selectedPost.value = post;
        isDeleteDialogOpen.value = true;
    }


    async function deletePost(id) {

        // 1 post muss selected sein
        if(!id) return

        // body: {id:id} muss nicht gesetzt werden, weil wir das schon über die params mitschicken 
        try {
            const result = await $fetch(`/api/posts/${id}`, {
                method: 'DELETE',
                headers: await authHeaders()
            })
            posts.value = posts.value.filter(post => post.id !== id) // optimistic update
            selectedPost.value = null
            feedbackType.value = result.storageDeleted ? 'success' : 'warning'
            feedback.value = result.storageDeleted
                ? 'Der Artikel und seine Mediendateien wurden gelöscht.'
                : 'Der Artikel wurde gelöscht, aber einige Mediendateien konnten nicht aus dem Storage entfernt werden.'
        }
        catch(e) {
            console.error('Fehler beim Löschen des Posts: ', e)
            feedbackType.value = 'error'
            feedback.value = e?.data?.statusMessage ?? 'Der Artikel konnte nicht gelöscht werden.'
        }
    }



</script>

<style scoped>
.carousel-order-item {
    cursor: grab;
}

.carousel-order-item:active {
    cursor: grabbing;
}

.carousel-order-item--dragging {
    opacity: 0.45;
}

.carousel-order-item--drop-target :deep(.v-card) {
    outline: 2px solid rgb(var(--v-theme-primary));
    outline-offset: -2px;
}

.board-image-wrapper {
    position: relative;
}

.board-image-delete {
    position: absolute;
    top: 8px;
    right: 8px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.15s ease;
}

.board-image-wrapper:hover .board-image-delete,
.board-image-wrapper:focus-within .board-image-delete {
    opacity: 1;
    pointer-events: auto;
}

@media (hover: none) {
    .board-image-delete {
        opacity: 1;
        pointer-events: auto;
    }
}
</style>
