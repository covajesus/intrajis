<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

// Components comunes
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const router = useRouter();

// Datos de la página y breadcrumb
const page = ref({ title: 'Editar Patente' });
const breadcrumbs = ref([
  { title: 'Patente', disabled: false, href: '#' },
  { title: 'Editar Patente', disabled: true, href: '#' }
]);

const formData = ref({
    branch_office_id: null as number | null, // Sucursal
    year: null as number | null, // Año
    semester: null as string | null, // Semestre
    file: null as File | null, // Archivo
});

const branch_offices = ref([]);
const years = ref<number[]>([2024, 2025, 2026]); // Almacenar los años en un array
const semesters = ref([
  { value: '1', text: '1° Semestre' },
  { value: '2', text: '2° Semestre' }
]); // Opciones de semestres
const alertMessage = ref('');

const fetchPatentData = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/patents/edit/${id}`);

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        semester: message.patent_data.semester,
        year: message.patent_data.year,
        branch_office_id: message.patent_data.branch_office_id,
        file: null,
    });

  } catch (error) {
    console.error('Error al obtener las patentes:', error);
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
    // Cambia el mítodo y endpoint para actualización
    const response = await axios.put(`http://127.0.0.1:8000/api/patents/update/${patentId}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    localStorage.setItem('update_patent_status', '1');
    router.push('/patents');
  } catch (error) {
    console.error('Error al actualizar la patente:', error);
    alert('Error al actualizar la patente.');
  }
};

const getBack = () => {
  router.push('/patents');
};

const route = useRoute();
const patentId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  fetchPatentData(Number(patentId));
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
              Actualizar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
        
      </v-card>
    </v-col>
    
  </v-row>
</template>


