<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Solicitar Caf' });
const breadcrumbs = ref([
    { title: 'Facturación', disabled: false, href: '#' },
    { title: 'Caf', disabled: false, href: '#' },
    { title: 'Boleta', disabled: false, href: '#' },
    {  title: 'Solicitar', disabled: true, href: '#' }
]);

const formData = ref({
    amount: null as string | null, // Rut
});

const alertMessage = ref('');

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.amount
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  // Crear el objeto JSON con los datos
  const data = {
    amount: formData.value.amount
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/cafs/request',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    if (response.data.message == 'No hay folios disponibles en el CAF') {
      alert('No hay folios disponibles en el CAF')
    }
    
    router.push('/caf_machine_tickets');
  } catch (error) {
    console.error('Error al solicitar CAF:', error);
    alert('Error al solicitar CAF.');
  }
};

const getBack = () => {
  router.push('/caf_machine_tickets'); // Redirigir a la página de creación de contratos
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
                <v-col cols="12" lg="12">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="amount"
                  type="number"
                  hide-details
                  v-model="formData.amount"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Solicitar </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


