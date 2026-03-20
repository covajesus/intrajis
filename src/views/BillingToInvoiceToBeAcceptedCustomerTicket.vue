<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Boleta' });
const breadcrumbs = ref([
    { title: 'Facturación', disabled: false, href: '#' },
    { title: 'Facturar', disabled: false, href: '#' },
    {  title: 'Boleta', disabled: true, href: '#' },
    { title: 'Editar Boleta', disabled: true, href: '#' }
]);

const chip_statuses = ref([
  { value: 1, text: 'Si' },
  { value: 0, text: 'No' }
]); 

const formData = ref({
    rut: null as string | null,
    branch_office_id: null as number | null,
    amount: null as string | null,
    chip_id: 0,
    customer: null as string | null,
    region_id: null as number | null,
    commune_id: null as number | null,
    email: null as string | null,
    activity: null as string | null,
    address: null as string | null,
    phone: null as string | null,
    status_id: 1
});

const branch_offices = ref([]);
const alertMessage = ref('');
const alertWarningMessage = ref('');
const regions = ref([]);
const communes = ref([]);

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth' // Desplazamiento suave
  });
};

// función para validar RUT chileno
const validateRut = (rut: string | null): boolean => {
  if (!rut) return false;

  // Eliminar puntos y guión
  const cleanRut = rut.replace(/[.-]/g, '');
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1).toUpperCase();

  if (!/^\d+$/.test(body) || (!/^\d|K$/.test(dv))) {
    return false;
  }

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const calculatedDv = 11 - (sum % 11);
  const expectedDv = calculatedDv === 11 ? '0' : calculatedDv === 10 ? 'K' : calculatedDv.toString();

  return dv === expectedDv;
};

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const fetchCustomerTicketData = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_tickets/edit/${id}`);

    // Parsear el mensaje si es un string JSON
    const message = typeof response.data.message === 'string'
      ? JSON.parse(response.data.message)
      : response.data.message;

    // Si se requieren los datos en el formulario, asignarlos
    if (message && message.customer_ticket_data) {
      const { customer_ticket_data } = message;

      // Calcular el total según el chip_id
      const total = customer_ticket_data.chip_id === 1 
        ? customer_ticket_data.total - 5000 
        : customer_ticket_data.total;

      // Actualizar formData
      formData.value = {
        ...formData.value,
        rut: customer_ticket_data.rut,
        branch_office_id: parseInt(customer_ticket_data.branch_office_id),
        amount: total,
        chip_id: customer_ticket_data.chip_id,
        customer: customer_ticket_data.customer,
        region_id: parseInt(customer_ticket_data.region_id),
        commune_id: parseInt(customer_ticket_data.commune_id),
        email: customer_ticket_data.email,
        activity: customer_ticket_data.activity,
        address: customer_ticket_data.address,
        phone: customer_ticket_data.phone,
        status_id: customer_ticket_data.status_id,
      };
    } else {
      console.warn('El mensaje no contiene los datos esperados.');
    }
  } catch (error) {
    console.error('Error al obtener los datos del ticket:', error);
  }
};

const submitForm = async () => {
  alertMessage.value = '';
  alertWarningMessage.value = ''; 

  // validación de los campos
  if (!formData.value.rut || !validateRut(formData.value.rut)) {
    alertMessage.value = 'El RUT ingresado no es válido.';
    scrollToTop(); // Desplazamos al inicio de la página
    return;
  }

  if (formData.value.email) {
    // validación del formato del correo
    if (!validateEmail(formData.value.email)) {
      alertMessage.value = 'El correo electrónico no tiene un formato válido.';
      scrollToTop(); // Desplazamos al inicio de la página
      return;
    }
  }

  // validación de los campos
  if (
    !formData.value.rut ||
    formData.value.branch_office_id === null ||
    formData.value.chip_id === null ||
    !formData.value.amount ||
    !formData.value.customer ||
    formData.value.region_id  === null ||
    formData.value.commune_id === null ||
    !formData.value.email ||
    !formData.value.activity ||
    !formData.value.address ||
    !formData.value.phone
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    scrollToTop(); // Desplazamos al inicio de la página
    return;
  }

  // Crear el objeto JSON con los datos
  const data = {
    id: Number(patentId),
    rut: formData.value.rut,
    branch_office_id: formData.value.branch_office_id.toString(),
    chip_id: formData.value.chip_id.toString(),
    amount: formData.value.amount,
    customer: formData.value.customer,
    region_id: formData.value.region_id.toString(),
    commune_id: formData.value.commune_id.toString(),
    email: formData.value.email,
    activity: formData.value.activity,
    address: formData.value.address,
    phone: formData.value.phone,
    will_save: 1
  };
  console.log(data)
  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets/to_be_accepted',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('tobeaccepted_customer_ticket_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/customer_tickets');
  } catch (error) {
    console.error('Error al aceptar la boleta:', error);
    alert('Error al generar la boleta.');
  }
};

const checkCustomerExistence = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/customers/existence/' + formData.value.rut
    );

    if (response.data.message === 'Customer does not exist') {
    } else {
      const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

      formData.value.customer = message.customer_data.customer;
      formData.value.region_id = parseInt(message.customer_data.region_id);
      formData.value.commune_id = parseInt(message.customer_data.commune_id);
      formData.value.email = message.customer_data.email;
      formData.value.activity = message.customer_data.activity;
      formData.value.address = message.customer_data.address;
      formData.value.phone = message.customer_data.phone;
    }
  } catch (error) {
    console.error('Error al verificar al cliente:', error);
    alert('Error al verificar al cliente.');
  }
};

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
  if (formData.value.region_id != null) {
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
  } else {
    try {
      const response = await axios.post(
        'http://127.0.0.1:8000/api/communes/all',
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
  }
};

const getBack = () => {
  router.push('/customer_tickets'); // Redirigir a la página de creación de contratos
};

const handleRegionChange = () => {
  console.log('Cambio de Región detectado, limpiando comuna.');
  formData.value.commune_id = null; // Restablece la comuna a null
  communes.value = []; // Limpia la lista de comunas visualmente
  getCommunes(); // Vuelve a cargar las comunas
};

const route = useRoute();
const patentId = route.params.id as string;
const statusId = route.params.status_id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
  getRegions();
  getCommunes();
  fetchCustomerTicketData(Number(patentId));
});

watch(
  () => formData.value.region_id,
  (newValue, oldValue) => {
    console.log('Cambio detectado en region_id:', { oldValue, newValue });

    // Solo restablecer commune_id si la Región cambií a un valor válido
    if (newValue !== oldValue && oldValue !== null) {
      formData.value.commune_id = null; // Limpia la comuna solo si cambia la Región
      communes.value = []; // Limpia visualmente la lista de comunas
      if (newValue !== null) {
        getCommunes(); // Carga las comunas si hay Región seleccionada
      }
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
                    <v-label class="mb-2">Sucursal</v-label>
                    <v-select
                    color="primary"
                    label="Selecciona una Sucursal"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.branch_office_id"
                    :items="branch_offices"
                    item-title="branch_office"
                    item-value="id"
                    >
                    </v-select>
                </v-col>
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
                  @blur="checkCustomerExistence"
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
                  aria-label="activity"
                  type="text"
                  hide-details
                  v-model="formData.activity"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Bruto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Bruto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="amount"
                  type="text"
                  hide-details
                  v-model="formData.amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Chip</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una opción"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.chip_id"
                  :items="chip_statuses"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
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


