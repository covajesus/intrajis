<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Editar Cliente' });
const breadcrumbs = ref([
    { title: 'Datos Maestros', disabled: false, href: '#' },
    { title: 'Cliente', disabled: false, href: '#' },
    {  title: 'Editar Cliente', disabled: true, href: '#' }
]);

const formData = ref({
    rut: null as string | null, // Rut
    region_id: null as number | null, // Sucursal
    commune_id: null as number | null, // Cliente
    customer: null as string | null, // Cliente
    email: null as string | null, // Email
    activity: null as string | null, // Actividad
    address: null as string | null, // Dirección
    phone: null as string | null, // Teléfono
});

const regions = ref([]);
const communes = ref([]);
const alertMessage = ref('');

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

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.rut ||
    formData.value.region_id === null ||
    formData.value.commune_id === null ||
    !formData.value.customer ||
    !formData.value.email ||
    !formData.value.activity ||
    !formData.value.address
    || !formData.value.phone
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
    phone: formData.value.phone,
    region_id: formData.value.region_id.toString(),
    commune_id: formData.value.commune_id.toString(),
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customers/update/' + customerId,
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('create_customer_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/customers');
  } catch (error) {
    console.error('Error al guardar el cliente:', error);
    alert('Error al guardar el cliente.');
  }
};

const fetchCustomerData = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/customers/edit/${id}`);

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        rut: message.customer_data.rut,
        customer: message.customer_data.customer,
        email: message.customer_data.email,
        activity: message.customer_data.activity,
        address: message.customer_data.address,
        region_id: message.customer_data.region_id,
        phone: message.customer_data.phone,
        commune_id: message.customer_data.commune_id,
    });

  } catch (error) {
    console.error('Error al obtener los datos:', error);
  }
};

const handleRegionChange = () => {
  console.log('Región seleccionada:', formData.value.region_id);
  getCommunes();
};

const getBack = () => {
  router.push('/customers'); // Redirigir a la página de creación de contratos
};

const route = useRoute();
const customerId = route.params.id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getRegions();
  fetchCustomerData(Number(customerId));
});

watch(
  () => formData.value.region_id,
  (newValue, oldValue) => {
    if (newValue !== null) {
      console.log(`Región cambií de ${oldValue} a ${newValue}`);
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
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.customer"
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
                  aria-label="rut"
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
                  aria-label="rut"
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
                  aria-label="rut"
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
              Actualizar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


