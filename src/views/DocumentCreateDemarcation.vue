<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const isLoading = ref(false);
const page = ref({ title: 'Crear Demarcación' });
const breadcrumbs = ref([
  { title: 'Demarcaciones', disabled: false, href: '#' },
  { title: 'Crear Demarcación', disabled: true, href: '#' }
]);

const answers = ref([
  { value: '1', text: 'Si' },
  { value: '2', text: 'No' }
]);

const formData = ref({
  branch_office_id: null as number | null, // Sucursal
  material_costs: '',
  labor_costs: '',
  made_arrows: null as number | null,
  file_made_arrows: null as File | null,
  made_pedestrian_crossing: null as number | null,
  file_made_pedestrian_crossing: null as File | null,
  made_disability: null as number | null,
  file_made_disability: null as File | null,
  made_island: null as number | null,
  file_made_island: null as File | null,
  made_pregnant: null as number | null,
  file_made_pregnant: null as File | null,
  made_wall: null as number | null,
  file_made_wall: null as File | null
});

const branch_offices = ref([]);
const years = ref<number[]>([]); // Almacenar los años en un array
const alertMessage = ref('');

// Generar años dinámicamente
const generateYears = () => {
  for (let year = 2010; year <= 2040; year++) {
    years.value.push(year);
  }
};

const getBranchOffices = async () => {
  isLoading.value = true;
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
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';

  if (!formData.value.branch_office_id) {
    alertMessage.value = 'Debe seleccionar una sucursal';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.material_costs) {
    alertMessage.value = 'Debe rellenar el campo costos de insumos';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.labor_costs) {
    alertMessage.value = 'Debe rellenar el campo costos de mano de obra';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_arrows) {
    alertMessage.value = 'Debe seleccionar si se hicieron las flechas';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_pedestrian_crossing) {
    alertMessage.value = 'Debe seleccionar si se hicieron lóneas de paso peatonal';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_disability) {
    alertMessage.value = 'Debe seleccionar si se hicieron espacios para personas con discapacidad';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_island) {
    alertMessage.value = 'Debe seleccionar si se hicieron islas donde están los equipos';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_pregnant) {
    alertMessage.value = 'Debe seleccionar si se hicieron espacios para embarazadas';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.made_wall) {
    alertMessage.value = 'Debe seleccionar si se hicieron pilares y/o muros';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const fd = new FormData();

  fd.append('branch_office_id', formData.value.branch_office_id.toString());

  fd.append('material_costs', formData.value.material_costs);
  fd.append('labor_costs', formData.value.labor_costs);
  fd.append('made_arrows', formData.value.made_arrows.toString());
  fd.append('made_pedestrian_crossing', formData.value.made_pedestrian_crossing.toString());
  fd.append('made_disability', formData.value.made_disability.toString());
  fd.append('made_island', formData.value.made_island.toString());
  fd.append('made_pregnant', formData.value.made_pregnant.toString());
  fd.append('made_wall', formData.value.made_wall.toString());
  fd.append('file_made_arrows', formData.value.file_made_arrows);
  fd.append('file_made_pedestrian_crossing', formData.value.file_made_pedestrian_crossing);
  fd.append('file_made_disability', formData.value.file_made_disability);
  fd.append('file_made_island', formData.value.file_made_island);
  fd.append('file_made_pregnant', formData.value.file_made_pregnant);
  fd.append('file_made_wall', formData.value.file_made_wall);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/demarcations/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('create_demarcation_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/demarcations');
  } catch (error) {
    console.error('Error al guardar la demarción:', error);
    alert('Error al subir el archivo o guardar la demarcación.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/demarcations'); // Redirigir a la página de creación de contratos
};

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
  generateYears();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <div class="pa-5">
          <h5 class="text-subtitle-1 mb-0">Datos</h5>
        </div>

        <v-divider></v-divider>
        <v-card-text>
          <!-- Lónea 1 -->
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
              />
            </v-col>
            <v-col cols="12" lg="3">
              <v-label class="mb-2">Costos de Insumos</v-label>
              <v-text-field
                label="Costos de Insumos"
                v-model="formData.material_costs"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
            <v-col cols="12" lg="3">
              <v-label class="mb-2">Costos de Mano de Obra</v-label>
              <v-text-field
                label="Costos de Mano de Obra"
                v-model="formData.labor_costs"
                variant="outlined"
                density="comfortable"
                hide-details
              />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Flechas</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_arrows"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_arrows"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Paso Peatonal</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_pedestrian_crossing"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_pedestrian_crossing"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Espacios para Personas con Discapacidad</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_disability"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_disability"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Islas Donde Están los Equipos</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_island"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_island"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Espacios de Embarazadas</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_pregnant"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_pregnant"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lónea 2 -->
          <v-row>
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Pilares y/o Muros</v-label>
            </v-col>
            <v-col cols="12" lg="3">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_wall"
                :items="answers"
                item-title="text"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="3">
              <v-file-input
                v-model="formData.file_made_wall"
                label="Adjuntar archivo"
                accept=".jpg,.png,.pdf"
                outlined
                dense
              ></v-file-input>
            </v-col>
          </v-row>

          <!-- Repite este patrón para las demás secciones -->
        </v-card-text>
        <v-col cols="12" class="text-end">
          <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
            <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
            Guardar
          </v-btn>

          <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
        </v-col>
      </v-card>
    </v-col>
  </v-row>
</template>


