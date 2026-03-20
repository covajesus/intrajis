<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Agregar Valor de Mónoxido de Carbono' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Formulario de Mónoxido de Carbono', disabled: false, href: '#' },
  { title: 'Agregar Valor de Mónoxido de Carbono', disabled: true, href: '#' }
]);

const formData = ref({
    branch_office_id: null as number | null, // Sucursal
    measure_value: '',
    added_date: '',
    file: null as File | null,
});

const alertMessage = ref('');
const branch_offices = ref([]);

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.branch_office_id ||
    !formData.value.measure_value ||
    !formData.value.added_date ||
    !formData.value.file
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return; // No continuar con el envío si hay campos vacíos
  }

  const fd = new FormData();
  fd.append('branch_office_id', formData.value.branch_office_id.toString());
  fd.append('measure_value', formData.value.measure_value);
  fd.append('added_date', formData.value.added_date);

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/carbon_monoxides/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    localStorage.setItem('create_carbon_monoxide_status', '1');

    router.push('/carbon_monoxides');
  } catch (error) {
    console.error('Error al guardar el valor de mónoxido de carbono:', error);
    alert('Error al subir el archivo o guardar el valor del mónoxido de carbono.');
  }
};

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/get_all_basement/', {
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

onMounted(() => {
  getBranchOffices();
});

const getBack = () => {
  window.history.back();
};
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
                <v-label class="mb-2">Valor de Medida</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Valor de Medida"
                  variant="outlined"
                  density="comfortable"
                  aria-label="measure_value"
                  type="text"
                  hide-details
                  v-model="formData.measure_value"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha y Hora</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha y Hora"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="datetime-local"
                  hide-details
                  v-model="formData.added_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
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


