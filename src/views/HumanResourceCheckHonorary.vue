<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Ver Datos de Honorario Generado' });
const breadcrumbs = ref([
  { title: 'Honorario', disabled: false, href: '#' },
  { title: 'Ver Datos de Honorario Generado Honorario', disabled: true, href: '#' }
]);

const answers = ref([
  { value: 1, text: 'Si' },
  { value: 2, text: 'No' }
]);

const honorary_types = ref([
  { value: 1, text: 'Part-Time' },
  { value: 2, text: 'Full-Time' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  honorary_reason_id: null as number | null,
  employee_to_replace: null as string | null,
  foreigner_id: null as string | null,
  replacement_employee_rut: null as string | null,
  replacement_employee_full_name: null as string | null,
  start_date: null as string | null,
  end_date: null as string | null,
  region_id: null as number | null,
  commune_id: null as number | null,
  address: null as string | null,
  bank_id: null as string | null,
  account_number: '',
  schedule_id: null as string | null,
  amount: '',
  observation: ''
});

const branch_offices = ref([]);
const honorary_reasons = ref([]);
const alertMessage = ref('');
const regions = ref([]);
const communes = ref([]);
const banks = ref([]);

// Monto con puntos de miles solo visualmente
const formattedAmount = computed({
  get() {
    if (!formData.value.amount) return '';

    // Eliminar todo lo que no sean dígitos
    const raw = formData.value.amount.toString().replace(/\D/g, '');
    if (!raw) return '';

    // Formatear con puntos de miles (es-CL)
    return new Intl.NumberFormat('es-CL').format(Number(raw));
  },
  set(value: string) {
    if (!value) {
      formData.value.amount = '';
      return;
    }

    // Guardar internamente solo los dígitos (sin puntos)
    const raw = value.replace(/\D/g, '');
    formData.value.amount = raw;
  }
});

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

const getBanks = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/banks/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    banks.value = response.data.message;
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

const getHonoraryReasons = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/honorary_reasons/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    honorary_reasons.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las razones:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const fetchHonoraryData = async (id: number) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/honoraries/edit/${id}`, {headers: { accept: 'application/json', Authorization: `Bearer ${token}`}});

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        branch_office_id: message.branch_office_id,
        honorary_reason_id: message.honorary_reason_id,
        employee_to_replace: message.employee_to_replace,
        foreigner_id: message.foreigner_id,
        replacement_employee_rut: message.replacement_employee_rut,
        replacement_employee_full_name: message.replacement_employee_full_name,
        start_date: message.start_date,
        end_date: message.end_date,
        region_id: message.region_id,
        commune_id: message.commune_id,
        address: message.address,
        bank_id: message.bank_id,
        account_number: message.account_number,
        schedule_id: message.schedule_id,
        amount: message.amount,
        observation: message.observation
    });

  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const submitForm = async () => {
  alertMessage.value = '';
  const token = localStorage.getItem('accessToken');

  if (
    !formData.value.branch_office_id ||
    !formData.value.honorary_reason_id ||
    !formData.value.employee_to_replace ||
    !formData.value.foreigner_id ||
    !formData.value.replacement_employee_full_name ||
    !formData.value.region_id ||
    !formData.value.commune_id ||
    !formData.value.address ||
    !formData.value.bank_id ||
    !formData.value.account_number ||
    !formData.value.schedule_id ||
    !formData.value.amount
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const fd = new FormData();

  if (formData.value.branch_office_id !== null) {
    fd.append('branch_office_id', formData.value.branch_office_id.toString());
  }

  if (formData.value.honorary_reason_id !== null) {
    fd.append('honorary_reason_id', formData.value.honorary_reason_id.toString());
  }

  if (formData.value.employee_to_replace !== null) {
    fd.append('employee_to_replace', formData.value.employee_to_replace);
  }

  if (formData.value.foreigner_id !== null) {
    fd.append('foreigner_id', formData.value.foreigner_id);
  }

  if (formData.value.replacement_employee_rut !== null) {
    fd.append('replacement_employee_rut', formData.value.replacement_employee_rut);
  }

  if (formData.value.replacement_employee_full_name !== null) {
    fd.append('replacement_employee_full_name', formData.value.replacement_employee_full_name);
  }

  if (formData.value.start_date !== null) {
    fd.append('start_date', formData.value.start_date);
  }

  if (formData.value.end_date !== null) {
    fd.append('end_date', formData.value.end_date);
  }

  if (formData.value.region_id !== null) {
    fd.append('region_id', formData.value.region_id.toString());
  }

  if (formData.value.commune_id !== null) {
    fd.append('commune_id', formData.value.commune_id.toString());
  }

  if (formData.value.address !== null) {
    fd.append('address', formData.value.address);
  }

  if (formData.value.bank_id !== null) {
    fd.append('bank_id', formData.value.bank_id);
  }

  if (formData.value.account_number !== null) {
    fd.append('account_number', formData.value.account_number);
  }

  if (formData.value.schedule_id !== null) {
    fd.append('schedule_id', formData.value.schedule_id);
  }

  if (formData.value.amount !== null && formData.value.amount !== '') {
    const rawAmount = formData.value.amount.toString().replace(/\D/g, '');
    fd.append('amount', rawAmount);
  }

  if (formData.value.observation !== null) {
    fd.append('observation', formData.value.observation);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/generate/' + patentId, fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    localStorage.setItem('accept_honorary_status', '1');

    router.push('/honoraries');
  } catch (error) {
    console.error('Error al guardar el honorario:', error);
    alert('Error al subir el archivo o guardar el honorario.');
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

const handleRegionChange = () => {
  console.log('Cambio de región detectado, limpiando comuna.');
  formData.value.commune_id = null; // Restablece la comuna a null
  communes.value = []; // Limpia la lista de comunas visualmente
  getCommunes(); // Vuelve a cargar las comunas
};

const getBack = () => {
  router.push('/honoraries');
};

const route = useRoute();
const patentId = route.params.id as string;

onMounted(() => {
  getBranchOffices();
  getHonoraryReasons();
  getRegions();
  getCommunes();
  getBanks();
  fetchHonoraryData(Number(patentId));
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
                <v-label class="mb-2">Motivo</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Motivo"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.honorary_reason_id"
                  :items="honorary_reasons"
                  item-title="honorary_reason"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Nombre Completo del Trabajador a Substituir</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Nombre Completo del Trabajador a Substituir"
                    variant="outlined"
                    density="comfortable"
                    aria-label="employee_to_replace"
                    type="text"
                    hide-details
                    v-model="formData.employee_to_replace"
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Tiene RUT el Trabajador?</v-label>
                <v-select
                    color="primary"
                    label="- Seleccionar -"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.foreigner_id"
                    :items="answers"
                    item-title="text"
                    item-value="value"
                  ></v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.foreigner_id == 1">
                <v-label class="mb-2">RUT del Trabajador</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Trabajador a Substituir"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.replacement_employee_rut"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Nombre Completo del Trabajador</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Nombre Completo del Trabajador"
                    variant="outlined"
                    density="comfortable"
                    aria-label="employee_to_replace"
                    type="text"
                    hide-details
                    v-model="formData.replacement_employee_full_name"
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == 2 || formData.honorary_reason_id == 3">
                <v-label class="mb-2">Desde</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Desde"
                    variant="outlined"
                    density="comfortable"
                    aria-label="start_date"
                    type="date"
                    hide-details
                    v-model="formData.start_date"
                  >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == 2 || formData.honorary_reason_id == 3">
                <v-label class="mb-2">Hasta</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Hasta"
                    variant="outlined"
                    density="comfortable"
                    aria-label="end_date"
                    type="date"
                    hide-details
                    v-model="formData.end_date"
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
                <v-label class="mb-2">Dirección</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Dirección"
                  variant="outlined"
                  density="comfortable"
                  aria-label="address"
                  type="text"
                  hide-details
                  v-model="formData.address"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Banco</v-label>
                <v-select
                    color="primary"
                    label="Banco"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.bank_id"
                    :items="banks"
                    item-title="bank"
                    item-value="id"
                  ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">N° de Cuenta</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="N° de Cuenta"
                    variant="outlined"
                    density="comfortable"
                    aria-label="account_number"
                    type="text"
                    hide-details
                    v-model="formData.account_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Honorario</v-label>
                <v-select
                    color="primary"
                    label="Tipo de Honorario"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.schedule_id"
                    :items="honorary_types"
                    item-title="text"
                    item-value="value"
                  ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto (CLP)</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Monto (CLP)"
                    variant="outlined"
                    density="comfortable"
                    aria-label="amount"
                    type="text"
                    hide-details
                    v-model="formattedAmount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Observaciones</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Observaciones"
                    variant="outlined"
                    density="comfortable"
                    aria-label="account_number"
                    type="text"
                    hide-details
                    v-model="formData.observation"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            
            <v-btn color="secondary" rounded="md" variant="outlined" @click="getBack" > Regresar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
