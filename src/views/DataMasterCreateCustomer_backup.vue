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
const loadingSiiData = ref(false);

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

  loadingSiiData.value = true;
  alertMessage.value = '';

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customers/get_sii_data',
      {
        rut: formData.value.rut
      },
      {
        headers: {
          'Content-Type': 'application/json',
          accept: 'application/json',
        },
      }
    );
    
    const siiData = response.data.message;
    console.log('Datos del SII:', siiData);
    
    // Llenar automáticamente los campos con los datos del SII
    if (siiData.customer) {
      formData.value.customer = siiData.customer;
    }
    if (siiData.activity) {
      formData.value.activity = siiData.activity;
    }
    if (siiData.address) {
      formData.value.address = siiData.address;
    }
    
  } catch (error: unknown) {
    console.error('Error al obtener datos del SII:', error);
    // No mostrar error si es solo que no se encontraron datos
    // alertMessage.value = 'No se encontraron datos del SII para este RUT.';
  } finally {
    loadingSiiData.value = false;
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
      <v-card variant="flat" rounded="lg">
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
                  :loading="loadingSiiData"
                  :placeholder="loadingSiiData ? 'Obteniendo datos del SII...' : 'Cliente'"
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
                <v-text-field
                  color="primary"
                  single-line
                  label="Actividad"
                  variant="outlined"
                  density="comfortable"
                  aria-label="activity"
                  type="text"
                  hide-details
                  v-model="formData.activity"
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
