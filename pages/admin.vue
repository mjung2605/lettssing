<template>
    <v-container class="pt-16">
        <h1>Admin-Seite</h1>
        <p class="pt-4">Hi! Das hier ist das "Kontrollzentrum" der Lett's Sing-Webseite. Hier kannst du neue Blog-Artikel erstellen oder alte Artikel aktualisieren oder löschen.</p>
 


        <h2 class="pt-12">Neuen Blog-Artikel erstellen</h2>
        <p class="pt-4">Hier wählst du zunächst einen passenden <b>Titel</b> für den Artikel und schreibst dann in der <b>Beschreibung</b> auf, was passiert ist, was ihr gemacht habt, wie viel Spaß es gemacht hat...
            Du solltest außerdem für jeden Artikel ein <b>Vorschaubild</b> auswählen, welches dann auf der Homepage als Erstes (neben dem Titel) angezeigt wird. Wähle etwas, was das Event gut repräsentiert! 
            Im Anschluss können in der <b>Bildergalerie</b> noch weitere Fotos oder Videos des Events hinzugefügt werden.</p>


            <!-- @submit.prevent verhindert das automatische handling bei click auf submit (senden an /post (bzw. /action, was wir hier eh nicht angegeben haben)
                sowie neuladen des Browsers). Stattdessen wird unsere Funktion unten aufgerufen und so über JS mit der Api kommuniziert-->
        <v-alert v-if="feedback" class="mt-4" :type="feedbackType" role="status">
            {{ feedback }}
        </v-alert>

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
                        <v-file-input
                        prepend-icon="mdi-camera"
                        variant="solo"
                        v-model="teaser_img"
                        label="Vorschaubild">
                        </v-file-input>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-file-input
                        prepend-icon="mdi-camera"
                        variant="solo"
                        v-model="img"
                        multiple
                        label="Bildergalerie">       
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
                        <v-img cover src="/images/placeholder.png" aspect-ratio="1/1" width="400px"></v-img>
                        <v-container class="d-flex flex-column ga-4 align-start">
                            <h2>{{ post.title }}</h2>
                            <p> {{ post.text.length > 400 ? post.text.slice(0, 400) + "..." : post.text }} </p>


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


    </v-container>

</template>


<script setup>

    // upload logic
    const createForm = ref(null)
    const isUploading = ref(false)
    const isUpdating = ref(false)
    const feedback = ref('')
    const feedbackType = ref('success')

    const title = ref('')
    const description = ref('')
    const teaser_img = ref(null) // noch nicht verwendet
    const img = ref([]) // noch nicht verwendet

    const textRules = [
        value => !!value?.trim() || 'Bitte fülle dieses Feld aus.'
    ]

    async function uploadPost() {
        if (isUploading.value) return

        const { valid } = await createForm.value.validate()
        if (!valid) return

        isUploading.value = true
        feedback.value = ''

        try {
            const post = await $fetch('/api/posts', {
                method: 'POST',
                body: { title: title.value, description: description.value }
            })
            posts.value = [post, ...(posts.value ?? [])]
            title.value = ''
            description.value = ''
            teaser_img.value = null
            img.value = []
            createForm.value.resetValidation()
            feedbackType.value = 'success'
            feedback.value = 'Der Artikel wurde erfolgreich erstellt.'
        }
        catch (error) {
            console.error('Fehler beim Hochladen des Posts: ', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? 'Der Artikel konnte nicht erstellt werden.'
        } finally {
            isUploading.value = false
        }
    }


    // fetch logic
    const { data: posts } = await useFetch('/api/posts');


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
        try {
            const updatedPost = await $fetch(`/api/posts/${id}`, {
                method: 'PUT',
                body: postChanges
            })
            posts.value = (posts.value ?? []).map(post => post.id === id ? updatedPost : post)
            isUpdateDialogOpen.value = false
            selectedPost.value = null
            feedbackType.value = 'success'
            feedback.value = 'Der Artikel wurde erfolgreich aktualisiert.'
        } catch (error) {
            console.error('Fehler beim Aktualisieren des Posts: ', error)
            feedbackType.value = 'error'
            feedback.value = error?.data?.statusMessage ?? 'Der Artikel konnte nicht aktualisiert werden.'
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
            await $fetch(`/api/posts/${id}`, {
                method: 'DELETE'
            })
            posts.value = posts.value.filter(post => post.id !== id) // optimistic update
            selectedPost.value = null
        }
        catch(e) {
            console.error('Fehler beim Löschen des Posts: ', e)

        }
    }



</script>