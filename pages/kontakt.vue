<template>
    <v-container class="pt-16"> 
        <h1 class="pt-8">Kontakt</h1>
        <p class="pt-8">Schreibe uns eine Nachricht!</p>
        <v-form ref="contactForm" class="pt-8" v-model="valid" @submit.prevent="onSubmit">
            <v-container class=" pr-0 pl-0">
                <v-row>
                    <v-col cols="12" md="6">
                        <v-text-field
                        variant="solo"
                        v-model="firstname"
                        :rules="textRules"
                        label="Vorname"
                        required>       
                        </v-text-field>
                    </v-col>
                    <v-col cols="12" md="6">
                        <v-text-field
                        variant="solo"
                        v-model="lastname"
                        :rules="textRules"
                        label="Nachname"
                        required>       
                        </v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-text-field
                        variant="solo"
                        v-model="email"
                        :rules="emailRules"
                        label="E-Mail-Adresse"
                        required>       
                        </v-text-field>
                    </v-col>
                    <v-col cols="12" sm="6">
                        <v-text-field
                        variant="solo"
                        v-model="tel"
                        :rules="telRules"
                        label="Telefonnummer (freiwillig)">       
                        </v-text-field>
                    </v-col>
                    <v-col cols="12">
                        <v-textarea
                        variant="solo"
                        v-model="message"
                        :rules="textRules"
                        label="Nachricht"
                        required>       
                        </v-textarea>
                    </v-col>
                    <v-col cols="12">

                        <!-- bindung zu variable checkbox (true/false bzw checked/not checked), s. skript -->
                        <v-checkbox v-model="checkbox" :rules="checkboxRules">

                            <!-- arbeitet mit label-slot der checkbox, setzt da was rein (das ist der Text neben der Checkbox) -->
                            <template v-slot:label>
                              <div>
                                Ich stimme der Verarbeitung meiner Daten gemäß der
                                <!-- click.stop verhindert Austritt des Klicks "nach außen", d.h. Anwählen der Checkbox wird nicht dadurch ausgelöst. -->
                                <a
                                  href="/datenschutz"
                                  target="_blank"
                                >Datenschutzerklärung</a>
                                 zu.
                              </div>
                            </template>
                        </v-checkbox>
                    </v-col>
                    <v-col class="d-flex justify-end">
                        <v-btn color="primary" type="submit">Absenden</v-btn>
                    </v-col>
                </v-row>
            </v-container>
        </v-form>

        <v-dialog max-width="450px" v-model="dialog">
            <v-card class="d-flex align-center justify-center p-4">
                <v-card-text class="d-flex align-center justify-center p-4 m-4">
                    <p >{{ dialogMessage }}</p>
                </v-card-text>
                <v-card-actions class="mb-4">
                    <v-btn width="30%" color="primary" class="m-4" @click="closeDialog()">OK</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
        
    </v-container>
</template>

<script setup>


    const contactForm = ref(null)
    const valid = ref(false)
    const firstname = ref('')
    const lastname = ref('')
    const email = ref('')
    const tel = ref('')
    const message = ref('')
    const checkbox = ref(false)
    const success = ref(null)
    const dialog = ref(false)
    const dialogMessage = ref('')

    // vue rules in form of array
    const textRules = [
        value => !!value || 'Bitte fülle dieses Feld aus.'
    ]

    const emailRules = [
        value => !!value || 'Bitte fülle dieses Feld aus.',
        value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Bitte gib eine gültige E-Mail-Adresse ein.'
    ]       

    const telRules = [
        value => value === '' ||
                /(\(?([\d \-\)\–\+\/\(]+){6,}\)?([ .\-–\/]?)([\d]+))/.test(value) ||
                'Bitte gib eine gültige Telefonnummer ein (freiwillig).'
    ]

    const checkboxRules = [
        value => value || 'Die E-Mail kann ohne die Zustimmung nicht versendet werden.'
    ]

    function onSubmit() {
        if(valid.value) sendEmail()
        else console.log("E-Mail value nicht valid")
    }

    // Hier als extra Funktion definiert, damit das Formular beim Schließen geleert wird (nur bei Erfolg)
    async function closeDialog() {
        dialog.value = false
        if (!success.value) return

        // Formular-Reset
        firstname.value = ''
        lastname.value = ''
        email.value = ''
        tel.value = ''
        message.value = ''
        checkbox.value = false
        success.value = false
        // damit bei leeren Feldern nicht direkt Validierungsfehler angezeigt werden
        await nextTick()
        contactForm.value?.resetValidation()
    }

    async function sendEmail() {

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: `${firstname.value} ${lastname.value}`,
                    email: email.value,
                    tel: tel.value,
                    message: message.value
                })
            })
            const result = await response.json()
            if (!response.ok || !result.success) {
                console.log(result.message);
                throw new Error(result.message || 'Die Nachricht konnte nicht versendet werden.')
            }
            success.value = true;
            dialogMessage.value = 'Die Nachricht wurde erfolgreich versendet.'
        } catch(error) {
            success.value = false;
            dialogMessage.value = 'Die Nachricht konnte leider nicht versendet werden. Bitte versuche es später erneut.'
        } finally {
            dialog.value = true
        }
    }

</script>
