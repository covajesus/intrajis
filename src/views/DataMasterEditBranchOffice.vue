<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Sucursal' });
const isLoading = ref(false);
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Sucursal', disabled: false, href: '#' },
  { title: 'Editar Sucursal', disabled: true, href: '#' }
]);

const formData = ref({
  branch_office: null as string | null,
  dte_code: null as string | null,
  region_id: null as number | null,
  commune_id: null as number | null,
  segment_id: null as number | null,
  zone_id: null as number | null,
  principal_id: null as number | null,
  getaway_machine_id: null as number | null,
  basement_id: null as number | null,
  visibility_id: null as number | null,
  status_id: null as number | null,
  address: '' as string,
  principal_supervisor: '' as string,
  opening_date: '' as string,
  closing_date: '' as string
});

const regions = ref<{ id: number; region: string }[]>([]);
const communes = ref([]);
const segments = ref([]);
const zones = ref([]);
const principals = ref([]);
const alertMessage = ref('');

const answers = ref([
  { value: 1, text: 'Si' },
  { value: 2, text: 'No' }
]);

const statuses = ref([
  { value: 7, text: 'Activa' },
  { value: 8, text: 'Inactiva' }
]);

const getRegions = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/regions/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    regions.value = data;
    console.log('Regiones cargadas:', regions.value);
    return true;
  } catch (error: unknown) {
    console.error('Error al obtener la lista de regiones:', error);
    return false;
  }
};

const getRegion = async (regionId: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/regions/edit/${regionId}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;

    formData.value.region_id = data.region;

    console.log('Región cargada:', data);
    return true;
  } catch (error: unknown) {
    console.error('Error al obtener la Región:', error);
    return false;
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const getBranchOffice = async (id: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  try {
    const token = localStorage.getItem('accessToken');

    const response = await axios.get(`http://127.0.0.1:8000/api/branch_offices/edit/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;
    formData.value = Object.assign({}, formData.value, {
      branch_office: message.branch_office,
      dte_code: message.dte_code,
      region_id: parseInt(message.region_id),
      commune_id: parseInt(message.commune_id),
      segment_id: parseInt(message.segment_id),
      principal_id: parseInt(message.principal_id),
      getaway_machine_id: parseInt(message.getaway_machine_id),
      basement_id: parseInt(message.basement_id),
      visibility_id: parseInt(message.visibility_id),
      zone_id: parseInt(message.zone_id),
      status_id: parseInt(message.status_id),
      address: message.address,
      principal_supervisor: message.principal_supervisor,
      opening_date: message.opening_date,
      closing_date: message.closing_date
    });

  } catch (error) {
    console.error('Error al obtener el usuario:', error);
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const getSegments = async () => {
  const accessToken = localStorage.getItem('accessToken');

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/segments/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    console.log(data);
    segments.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de segmentos:', error);
    }
  }
};

const getZones = async () => {
  const accessToken = localStorage.getItem('accessToken');

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/zones/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    console.log(data);
    zones.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de zonas:', error);
    }
  }
};

const getPrincipals = async () => {
  const accessToken = localStorage.getItem('accessToken');

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/principals/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    console.log(data);
    principals.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de principales:', error);
    }
  }
};

const getCommunes = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/communes/' + formData.value.region_id, {
      headers: {
        accept: 'application/json'
      }
    });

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
  const token = localStorage.getItem('accessToken');
  alertMessage.value = '';

  const missingFields: string[] = [];

  if (!formData.value.branch_office) missingFields.push('Sucursal');
  if (!formData.value.commune_id) missingFields.push('Comuna');
  if (!formData.value.segment_id) missingFields.push('Segmento');
  if (!formData.value.zone_id) missingFields.push('Zona');
  if (!formData.value.principal_id) missingFields.push('Rubro');
  if (!formData.value.getaway_machine_id) missingFields.push('Redcomercio');
  if (!formData.value.basement_id) missingFields.push('Subterraneo');
  if (!formData.value.visibility_id) missingFields.push('Visibilidad');
  if (!formData.value.status_id) missingFields.push('Estado');
  if (!formData.value.address) missingFields.push('Dirección');
  if (!formData.value.principal_supervisor) missingFields.push('Supervisor principal');

  if (missingFields.length > 0) {
    alertMessage.value = `Los siguientes campos son obligatorios: ${missingFields.join(', ')}`;
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Scroll al inicio
    return;
  }

  const fd = new FormData();

  fd.append('id', branchofficeId);
  fd.append('branch_office', formData.value.branch_office);
  fd.append('dte_code', formData.value.dte_code ?? '');
  fd.append('region_id', formData.value.region_id.toString());
  fd.append('commune_id', formData.value.commune_id.toString());
  fd.append('segment_id', formData.value.segment_id.toString());
  fd.append('zone_id', formData.value.zone_id.toString());
  fd.append('principal_id', formData.value.principal_id.toString());
  fd.append('getaway_machine_id', formData.value.getaway_machine_id.toString());
  fd.append('basement_id', formData.value.basement_id.toString());
  fd.append('visibility_id', formData.value.visibility_id.toString());
  fd.append('status_id', formData.value.status_id.toString());
  fd.append('address', formData.value.address);
  fd.append('principal_supervisor', formData.value.principal_supervisor);
  fd.append('opening_date', formData.value.opening_date ?? '');
  fd.append('closing_date', formData.value.closing_date ?? '');

  isLoading.value = true;

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/branch_offices/update/', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    localStorage.setItem('edit_branch_office_status', '1');
    router.push('/branch_offices');
  } catch (error) {
    console.error('Error al actualizar la sucursal:', error);
    alertMessage.value = 'Hubo un error al actualizar la sucursal. Por favor, revisa los datos e intenta de nuevo.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } finally {
    isLoading.value = false;
  }
};

const handleRegionChange = () => {
  console.log('Región seleccionada:', formData.value.region_id);
  getCommunes();
};

const getBack = () => {
  router.push('/branch_offices');
};

const route = useRoute();
const branchofficeId = route.params.id as string;

watch(
  () => formData.value.region_id,
  (newValue, oldValue) => {
    if (newValue !== null) {
      console.log(`Región cambií de ${oldValue} a ${newValue}`);
      getCommunes();
    }
  }
);

onMounted(async () => {
  isLoading.value = true;

  try {
    await Promise.all([
      getRegions(),
      getSegments(),
      getZones(),
      getPrincipals()
    ]);
    await getBranchOffice(Number(branchofficeId));
  } finally {
    isLoading.value = false;
  }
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
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Sucursal</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Sucursal"
                  variant="outlined"
                  density="comfortable"
                  aria-label="branch_office"
                  type="text"
                  hide-details
                  v-model="formData.branch_office"
                  @change="handleRegionChange"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Cídigo DTE</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Cídigo DTE"
                  variant="outlined"
                  density="comfortable"
                  aria-label="dte_code"
                  type="text"
                  hide-details
                  v-model="formData.dte_code"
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
                <v-label class="mb-2">Segmento</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Segmento"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.segment_id"
                  :items="segments"
                  item-title="segment"
                  item-value="id"
                />
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Zonas</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Zona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.zone_id"
                  :items="zones"
                  item-title="zone"
                  item-value="id"
                />
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Rubro</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Rubro"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.principal_id"
                  :items="principals"
                  item-title="principal"
                  item-value="id"
                />
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Es una caja de Redcomercio?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.getaway_machine_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Va a estar visible?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.visibility_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Es un estacionamiento de subterraneo?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.basement_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Estatus</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.status_id"
                  :items="statuses"
                  item-title="text"
                  item-value="value"
                ></v-select>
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
                <v-label class="mb-2">RUT del Supervisor</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Supervisor"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="principal_supervisor"
                  type="text"
                  hide-details
                  v-model="formData.principal_supervisor"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Apertura</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Apertura"
                  variant="outlined"
                  density="comfortable"
                  aria-label="opening_date"
                  type="date"
                  hide-details
                  v-model="formData.opening_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Cierre</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Cierre"
                  variant="outlined"
                  density="comfortable"
                  aria-label="closing_date"
                  type="date"
                  hide-details
                  v-model="formData.closing_date"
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

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


