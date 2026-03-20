<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Aperturar Mes de Abonados' });
const breadcrumbs = ref([
    { title: 'Facturación', disabled: false, href: '#' },
    { title: 'Facturar', disabled: false, href: '#' },
    { title: 'Aperturar Mes de Abonados', disabled: true, href: '#' }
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
});

const branch_offices = ref([]);
const alertMessage = ref('');

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.rut ||
    formData.value.branch_office_id === null ||
    formData.value.chip_id === null ||
    !formData.value.amount
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  // Crear el objeto JSON con los datos
  const data = {
    rut: formData.value.rut,
    branch_office_id: formData.value.branch_office_id.toString(),
    chip_id: formData.value.chip_id.toString(),
    amount: formData.value.amount,
    will_save: 1,
  };

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_bills/generate_bill',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('create_customer_bill_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/customer_bills');
  } catch (error) {
    console.error('Error al generar la factura:', error);
    alert('Error al generar la factura.');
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

const getBack = () => {
  router.push('/customer_bills'); // Redirigir a la página de creación de contratos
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
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Generar </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


