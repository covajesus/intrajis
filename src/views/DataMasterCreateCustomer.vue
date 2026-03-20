<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Crear Cliente' });
const breadcrumbs = ref([
    { title: 'Datos Maestros', disabled: false, href: '#' },
    { title: 'Cliente', disabled: false, href: '#' },
    {  title: 'Crear Cliente', disabled: true, href: '#' }
]);

const formData = ref({
    rut: null as string | null, // Rut
    region_id: null as number | null, // Región
    commune_id: null as number | null, // Comuna
    customer: null as string | null, // Cliente
    email: null as string | null, // Email
    activity: null as string | null, // Actividad
    address: null as string | null, // Dirección
    phone: null as string | null, // Teléfono
});

const regions = ref([]);
const communes = ref([]);
const alertMessage = ref('');
const isLoading = ref(false);
const activities = ref([]);
const scrapperFailed = ref(false);

const getRegions = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/regions/',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    regions.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getCommunes = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/communes/' + formData.value.region_id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    communes.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de comunas:', error);
    }
  }
};

const getSiiData = async () => {
  if (!formData.value.rut) {
    return; // Si no hay RUT, no hacer nada
  }

  // Verificar que el RUT tenga el formato correcto (al menos 8 caracteres)
  if (formData.value.rut.length < 8) {
    return; // RUT muy corto, no buscar
  }

  isLoading.value = true;
  alertMessage.value = '';
  scrapperFailed.value = false; // Reset del estado de falla

  // PRIMERO: Verificar si el cliente ya existe
  const customerExists = await checkCustomerExistence(formData.value.rut);
  if (customerExists) {
    alertMessage.value = 'El cliente ya se encuentra registrado.';
    formData.value.rut = null; // Limpiar el campo RUT
    isLoading.value = false;
    return; // No continuar con la búsqueda en SII
  }

  // SEGUNDO: Si no existe, buscar en SII
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/scrappers/customer_data/${formData.value.rut}`,
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
      }
    );
    
    const siiResponse = response.data;
    console.log('Datos del SII:', siiResponse);
    
    // Verificar si la consulta fue exitosa
    if (siiResponse.success && siiResponse.data && siiResponse.data.datos_contribuyente) {
      const contribuyente = siiResponse.data.datos_contribuyente;
      
      // Llenar automáticamente el campo cliente con la razón social
      if (contribuyente.razon_social) {
        formData.value.customer = contribuyente.razon_social;
      }
      
      // Cargar las actividades económicas en el select
      if (siiResponse.data.actividades_economicas && siiResponse.data.actividades_economicas.length > 0) {
        activities.value = siiResponse.data.actividades_economicas.map((actividad: any) => ({
          text: actividad.giro,
          value: actividad.giro,
          codigo: actividad.codigo
        }));
        
        // Limpiar la actividad seleccionada para que el usuario elija
        formData.value.activity = null;
        scrapperFailed.value = false; // Scrapper funcionó correctamente
      } else {
        // No hay actividades, considerar como falla
        scrapperFailed.value = true;
        activities.value = [];
        alertMessage.value = 'No se encontraron actividades para este RUT en el SII.';
      }
    } else {
      // Falla en la consulta
      scrapperFailed.value = true;
      activities.value = [];
      alertMessage.value = 'No se encontraron datos para este RUT en el SII.';
    }
    
  } catch (error: unknown) {
    console.error('Error al obtener datos del SII:', error);
    scrapperFailed.value = true; // Marcar como fallido cuando hay error
    activities.value = [];
    alertMessage.value = 'Error al consultar los datos del SII. Inténtalo nuevamente.';
  } finally {
    isLoading.value = false;
  }
};

const checkCustomerExistence = async (rut: string) => {
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/customers/existence/${rut}`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    // Si la respuesta es exitosa, significa que el cliente existe
    return response.data.message;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al verificar existencia del cliente:', error);
      // Si hay error, asumimos que no existe para poder continuar
      return false;
    }
  }
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // Validación de los campos
  if (
    !formData.value.rut ||
    formData.value.region_id === null ||
    formData.value.commune_id === null ||
    !formData.value.customer ||
    !formData.value.email ||
    !formData.value.activity ||
    !formData.value.address ||
    !formData.value.phone
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  // Crear el objeto JSON con los datos
  const data = {
    rut: formData.value.rut,
    customer: formData.value.customer,
    email: formData.value.email,
    activity: formData.value.activity,
    address: formData.value.address,
    region_id: formData.value.region_id.toString(),
    commune_id: formData.value.commune_id.toString(),
    phone: formData.value.phone,
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customers/store',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Almacenamos el estado de la creación del cliente
    localStorage.setItem('create_customer_status', '1');

    // Redirigir a la página de clientes si todo salió bien
    router.push('/customers');
  } catch (error) {
    console.error('Error al guardar el cliente:', error);
    alert('Error al guardar el cliente.');
  }
};

const handleRegionChange = () => {
  console.log('Región seleccionada:', formData.value.region_id);
  getCommunes();
};

const getBack = () => {
  router.push('/customers'); // Redirigir a la página de clientes
};

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getRegions();
});

watch(
  () => formData.value.region_id,
  (newValue: number | null, oldValue: number | null) => {
    if (newValue !== null) {
      console.log(`Región cambió de ${oldValue} a ${newValue}`);
      getCommunes();
    }
  }
);
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
                <v-col cols="12" lg="6">
                <v-label class="mb-2">RUT</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.rut"
                  @blur="getSiiData"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Cliente"
                  variant="outlined"
                  density="comfortable"
                  aria-label="client"
                  type="text"
                  hide-details
                  v-model="formData.customer"
                  :loading="isLoading"
                  :placeholder="isLoading ? 'Obteniendo datos del SII...' : 'Cliente'"
                  @blur="formData.customer = formData.customer?.toUpperCase()"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Región</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Región"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.region_id"
                  :items="regions"
                  item-title="region"
                  item-value="id"
                  @change="handleRegionChange"
                />
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Comuna</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Comuna"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.commune_id"
                  :items="communes"
                  item-title="commune"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Correo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="email"
                  type="email"
                  hide-details
                  v-model="formData.email"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Dirección</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Dirección"
                  variant="outlined"
                  density="comfortable"
                  aria-label="address"
                  type="text"
                  hide-details
                  v-model="formData.address"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Teléfono</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono"
                  variant="outlined"
                  density="comfortable"
                  aria-label="phone"
                  type="text"
                  hide-details
                  v-model="formData.phone"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Actividad</v-label>
                <!-- Select cuando el scrapper funciona -->
                <v-select
                  v-if="!scrapperFailed && activities.length > 0"
                  color="primary"
                  label="Selecciona una Actividad"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.activity"
                  :items="activities"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
                <!-- Input cuando el scrapper falla -->
                <v-text-field
                  v-else
                  color="primary"
                  single-line
                  label="Actividad"
                  variant="outlined"
                  density="comfortable"
                  aria-label="activity"
                  type="text"
                  hide-details
                  v-model="formData.activity"
                  :placeholder="scrapperFailed ? 'Ingresa manualmente la actividad' : 'Ingresa un RUT para cargar actividades'"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" >
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar 
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
