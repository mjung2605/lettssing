<template>
    <!-- $event ist platzhalter für was auch immer der hoschschickt, hier false, wird getriggert bei z.B. klicken von esc oder klicken außerhalb-->
    <v-dialog :model-value="modelValue" @update:model-value="emit('update:modelValue', $event)" width="500px">
        <v-card class="p-8" max-width="500" :title="post?.title" text="Hier kannst du den Artikel nach Belieben bearbeiten.">
        

            <v-form ref="editForm" class="p-8" @submit.prevent="confirmUpdate">
                <v-text-field v-model="newTitle" label="Titel" :rules="textRules" required />
                <v-textarea v-model="newDesc" label="Beschreibung" :rules="textRules" required />

                <v-card-actions>
                    <v-btn color="primary" type="button" :disabled="loading" @click="emit('update:modelValue', false)">Abbrechen</v-btn>
                    <v-btn color="primary" type="submit" :loading="loading" :disabled="loading">Bearbeiten bestätigen</v-btn>
                </v-card-actions>
            </v-form>
        </v-card>

    </v-dialog>


</template>

<script setup>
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
    const editForm = ref(null)
    const textRules = [value => !!value?.trim() || 'Bitte fülle dieses Feld aus.']

    watch(() => props.post, (post) => {
        newTitle.value = post?.title ?? ''
        newDesc.value = post?.text ?? ''
    }, { immediate: true })

    async function confirmUpdate() {
        const { valid } = await editForm.value.validate()
        if (!valid) return

        emit('confirm', {
            title: newTitle.value.trim(),
            description: newDesc.value.trim()
        })
    }


</script>