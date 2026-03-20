<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Aperturar Mes de Abonados' });
const breadcrumbs = ref([
    { title: 'Facturación', disabled: false, href: '#' },
    { title: 'Facturar', disabled: false, href: '#' },
    { title: 'Aperturar Mes de Abonados', disabled: true, href: '#' }
]);

const formData = ref({
    period: null as string | null,
});

const alertErrorMessage = ref('');
const alertSuccessMessage = ref('');

const submitForm = async () => {
    isLoading.value = true;
    alertErrorMessage.value = ''; // Reseteamos el mensaje de alerta

    // validación de los campos
    if (
        !formData.value.period
    ) {
        alertErrorMessage.value = 'Todos los campos son obligatorios.';
        return; // No continuar con el envío si hay campos vacíos
    }

    try {
        const response = await axios.get(
        'http://127.0.0.1:8000/api/dtes/open_customer_billing_period/' + formData.value.period
        );

        const backend_response = response.data.message;

        if (backend_response === 'Opened period successfully') {
            alertSuccessMessage.value = 'Periodo aperturado con éxito';
        } else {
            alertErrorMessage.value = 'El periodo no se puede aperturar';
        }
    } catch (error) {
        console.error('Error al aperturar el periodo:', error);
        alert('Error al aperturar el periodo.');
    } finally {
        isLoading.value = false;
    }
};

const getBack = () => {
  router.push('/'); // Redirigir a la página de creación de contratos
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertSuccessMessage" type="success">
      {{ alertSuccessMessage }}
    </v-alert>
    <v-alert v-if="alertErrorMessage" type="error">
      {{ alertErrorMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
                <v-col cols="12" lg="12">
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="period"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Aperturar </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


