<template>
    <v-container class="d-flex flex-column flex-md-row ga-md-8 pl-0 pr-0">

        <v-alert v-if="error" type="error">Die Vorstandsdaten konnten nicht geladen werden.</v-alert>
        <v-carousel v-else-if="people?.length" id="board-carousel" v-model="currentSlide" hide-delimiters>
            <v-carousel-item
                v-for="person in people"
                :key="person.id"
                :src="person.img || '/images/placeholder.png'"
                :alt="person.name || (person.isGroup ? 'Gruppenbild' : 'Vorstandsfoto')"
                cover
            />
        </v-carousel>
                
        <v-container v-if="boardMembers.length" class="pa-0 pb-16">
            <p class="pb-md-4"> Von links nach rechts: </p>
            <p v-for="person in boardMembers" :key="person.id">
                - <a href="#board-carousel" @click.prevent="showPerson(person)">{{ person.name }}</a> ({{ person.role }})
            </p>
        </v-container> 
            
    </v-container>
</template>

<script setup>

    const { data: people, error } = await useFetch('/api/people')
    const currentSlide = ref(0)
    const boardMembers = computed(() => (people.value ?? []).filter(person => !person.isGroup))

    function showPerson(person) {
        const index = people.value?.findIndex(item => item.id === person.id) ?? -1
        if (index < 0) return
        currentSlide.value = index
        document.getElementById('board-carousel')?.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        })
    }

</script>