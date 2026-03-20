<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Detalle de Demarcación' });
const breadcrumbs = ref([
  { title: 'Demarcaciones', disabled: false, href: '#' },
  { title: 'Detalle de Demarcación', disabled: true, href: '#' }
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
const years = ref<number[]>([]); // Almacenar los aí±os en un array
const alertMessage = ref('');
const isLoading = ref(false);

// Generar aí±os dinámicamente
const generateYears = () => {
  for (let year = 2010; year <= 2040; year++) {
    years.value.push(year);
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

const fetchDemarcationData = async (id: number) => {
  isLoading.value = true;

  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/demarcations/edit/${id}`, {headers: { accept: 'application/json', Authorization: `Bearer ${token}`}});

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        branch_office_id: message.demarcation_data.branch_office_id,
        material_costs: message.demarcation_data.material_costs,
        labor_costs: message.demarcation_data.labor_costs,
        made_arrows: message.demarcation_data.made_arrows,
        file_made_arrows: message.demarcation_data.file_made_arrows,
        made_pedestrian_crossing: message.demarcation_data.made_pedestrian_crossing,
        file_made_pedestrian_crossing: message.demarcation_data.file_made_pedestrian_crossing,
        made_disability: message.demarcation_data.made_disability,
        made_island: message.demarcation_data.made_island,
        made_pregnant: message.demarcation_data.made_pregnant,
        made_wall: message.demarcation_data.made_wall,
        file_made_disability: message.demarcation_data.file_made_disability,
        file_made_island: message.demarcation_data.file_made_island,
        file_made_pregnant: message.demarcation_data.file_made_pregnant,
        file_made_wall: message.demarcation_data.file_made_wall
    });

  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  } finally {
    isLoading.value = false;
  }
};

const route = useRoute();
const demarcationId = route.params.id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
  generateYears();
  fetchDemarcationData(Number(demarcationId));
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
        <div class="pa-5">
          <h5 class="text-subtitle-1 mb-0">Datos</h5>
        </div>

        <v-divider></v-divider>
        <v-card-text>
          <!-- Lí­nea 1 -->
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
                :disabled="true"
                item-value="id"
              />
            </v-col>
            <v-col cols="12" lg="3">
              <v-label class="mb-2">Costos de Insumos (CLP)</v-label>
              <v-text-field
                label="Costos de Insumos"
                v-model="formData.material_costs"
                variant="outlined"
                density="comfortable"
                :disabled="true"
                hide-details
              />
            </v-col>
            <v-col cols="12" lg="3">
              <v-label class="mb-2">Costos de Mano de Obra (CLP)</v-label>
              <v-text-field
                label="Costos de Mano de Obra"
                v-model="formData.labor_costs"
                variant="outlined"
                :disabled="true"
                density="comfortable"
                hide-details
              />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Flechas</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_arrows"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_arrows}`" height="350" />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Paso Peatonal</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_pedestrian_crossing"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_pedestrian_crossing}`" height="350" />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Espacios para Personas con Discapacidad</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_disability"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_disability}`" height="350" />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Islas Donde Están los Equipos</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_island"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_island}`" height="350" />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Espacios de Embarazadas</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_pregnant"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_pregnant}`" height="350" />
            </v-col>
          </v-row>

          <v-divider class="my-4" />

          <!-- Lí­nea 2 -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Pilares y/o Muros</v-label>
            </v-col>
            <v-col cols="12" lg="2">
              <v-select
                color="primary"
                label="Selecciona"
                density="comfortable"
                variant="outlined"
                hide-details
                v-model="formData.made_wall"
                :items="answers"
                item-title="text"
                :disabled="true"
                item-value="value"
              ></v-select>
            </v-col>
            <v-col cols="12" lg="6">
                <img :src="`https://jisbackend.com/files/${formData.file_made_wall}`" height="350" />
            </v-col>
          </v-row>

          <!-- Repite este patrón para las demás secciones -->
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
