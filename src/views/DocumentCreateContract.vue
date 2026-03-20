<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Crear Contrato' });
const breadcrumbs = ref([
  { title: 'Contrato', disabled: false, href: '#' },
  { title: 'Crear Contrato', disabled: true, href: '#' }
]);

const contractTypes = [
  { id: 1, name: 'Fijo' },
  { id: 2, name: 'Fijo-Variable' },
  { id: 3, name: 'Variable' }
];

const currencyTypes = [
{ id: null, name: '- Selecciona -' },
  { id: 'UF', name: 'UF' },
  { id: 'CLP', name: 'CLP' }
];

const formData = ref({
  rut: '',
  client: '',
  start_date: '',
  end_date: '',
  renovation_date: '',
  branch_office_id: null as number | null, // Cambia aquí
  address: '',
  contract_type_id: null as number | null,
  amount: '',
  currency: null, // Default currency type
  file: null as File | null, // Ajusta el tipo de file
});

const branch_offices = ref([]);
const alertMessage = ref('');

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

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.rut ||
    !formData.value.client ||
    !formData.value.start_date ||
    !formData.value.renovation_date ||
    formData.value.branch_office_id === null ||
    !formData.value.address ||
    formData.value.contract_type_id === null ||
    !formData.value.currency
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  const fd = new FormData();
  fd.append('rut', formData.value.rut);
  fd.append('client', formData.value.client);
  fd.append('start_date', formData.value.start_date);
  fd.append('renovation_date', formData.value.renovation_date);
  fd.append('end_date', formData.value.end_date);
  fd.append('address', formData.value.address);
  fd.append('currency', formData.value.currency);
  fd.append('amount', formData.value.amount);
  
  if (formData.value.branch_office_id !== null) {
    fd.append('branch_office_id', formData.value.branch_office_id.toString());
  }

  if (formData.value.contract_type_id !== null) {
    fd.append('contract_type_id', formData.value.contract_type_id.toString());
  }

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/contracts/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('create_contract_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/contracts');
  } catch (error) {
    console.error('Error al guardar el contrato:', error);
    alert('Error al subir el archivo o guardar el contrato.');
  }
};

const getBack = () => {
  router.push('/contracts'); // Redirigir a la página de creación de contratos
};

getBranchOffices();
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
                <v-label class="mb-2">Mandante</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Mandante"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Inicio del Contrato</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Inicio del Contrato"
                  aria-label="zip"
                  density="comfortable"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.start_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Termino del Contrato</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Termino del Contrato"
                  aria-label="zip"
                  density="comfortable"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.end_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Renovación del Contrato</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Renovación del Contrato"
                  aria-label="zip"
                  density="comfortable"
                  variant="outlined"
                  type="date"
                  hide-details
                  v-model="formData.renovation_date"
                >
                </v-text-field>
              </v-col>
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
                <v-label class="mb-2">Dirección</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Dirección"
                  aria-label="zip"
                  density="comfortable"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.address"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipos de Contratos</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Tipo de Contrato"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.contract_type_id"
                  :items="contractTypes"
                  item-title="name"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Moneda</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de Moneda"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.currency"
                  :items="currencyTypes"
                  item-title="name"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  aria-label="zip"
                  density="comfortable"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Subir Archivo</v-label>
                <v-file-input
                  v-model="formData.file"
                  label="Selecciona un archivo"
                  accept=".jpg,.png,.pdf"
                  outlined
                  dense
                ></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
        
      </v-card>
    </v-col>
    
  </v-row>
</template>


