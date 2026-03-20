<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Crear Cliente' });
const breadcrumbs = ref([
  { title: 'Cliente', disabled: false, href: '#' },
  { title: 'Crear Cliente', disabled: true, href: '#' }
]);

const formData = ref({
    branch_office_id: null as number | null, // Sucursal
    year: null as number | null, // Año
    semester: null as string | null, // Semestre
    file: null as File | null, // Archivo
});

const branch_offices = ref([]);
const alertMessage = ref('');

// Años disponibles (últimos 5 años y siguientes 2)
const currentYear = new Date().getFullYear();
const years = ref(Array.from({length: 8}, (_, i) => currentYear - 3 + i));

// Semestres disponibles
const semesters = ref([
  { value: '1', text: 'Primer Semestre' },
  { value: '2', text: 'Segundo Semestre' }
]);

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.branch_office_id ||
    !formData.value.year ||
    !formData.value.semester // Validar el semestre
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  const fd = new FormData();

  if (formData.value.branch_office_id !== null) {
    fd.append('branch_office_id', formData.value.branch_office_id.toString());
  }

  if (formData.value.year !== null) {
    fd.append('year', formData.value.year.toString());
  }

  if (formData.value.semester !== null) {
    fd.append('semester', formData.value.semester);
  }

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/customers/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Almacenamos el estado de la creación del cliente
    localStorage.setItem('create_customer_status', '1');

    // Redirigir a la página de clientes si todo salií bien
    router.push('/customers');
  } catch (error) {
    console.error('Error al guardar el cliente:', error);
    alert('Error al subir el archivo o guardar el cliente.');
  }
};

const getBack = () => {
  router.push('/customers'); // Redirigir a la página de clientes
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
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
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
              <v-col cols="12" lg="4">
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Año</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Año"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.year"
                  :items="years"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Semestre</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Semestre"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.semester"
                  :items="semesters"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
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


