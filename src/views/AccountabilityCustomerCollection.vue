<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Recaudación de Abonados' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Recaudación de Abonados', disabled: true, href: '#' }
]);

const formData = ref({
  period: null as string | null,
});

const branch_offices = ref([]);
const alertMessage = ref('');
const alertSuccessMessage = ref('');
const isLoading = ref(false);

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  isLoading.value = true; // Iniciar el estado de carga
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.period
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  const dataToSend = { period: formData.value.period };

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/customer_collections/collect', dataToSend, {
        headers: {
          accept: 'application/json',
        },
      });

    alertSuccessMessage.value = 'Recaudación de abonados cargada correctamente.';

    formData.value.period = null; // Limpiar el campo de periodo despuón de enviar el formulario

  } catch (error) {
    console.error('Error al guardar la recaaudación de abonados:', error);
    alert('Error al subir el archivo o guardar la recaudaación de abonados.');
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const getBack = () => {
  router.push('/'); // Redirigir a la página de creación de contratos
};

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-alert v-if="alertSuccessMessage" type="success">
      {{ alertSuccessMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card variant="flat" rounded="lg" v-if="isLoading == false">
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
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Cargar </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


