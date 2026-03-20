<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Honorario' });
const breadcrumbs = ref([
  { title: 'Honorario', disabled: false, href: '#' },
  { title: 'Revisar Honorario', disabled: true, href: '#' }
]);

const answers = ref([
  { value: 1, text: 'Si' },
  { value: 2, text: 'No' }
]);

const honorary_types = ref([
  { value: 1, text: 'Part-Time' },
  { value: 2, text: 'Full-Time' }
]);

const account_types = ref([
  { id: 1, account_type: 'RUT' },
  { id: 2, account_type: 'Corriente' },
  { id: 3, account_type: 'Vista' },
]);


const formData = ref({
  branch_office_id: null as number | null,
  honorary_reason_id: null as number | null,
  employee_to_replace: null as string | null,
  foreigner_id: null as string | null,
  replacement_employee_rut: null as string | null,
  replacement_employee_full_name: null as string | null,
  email: null as string | null,
  account_type_id: null as string | null,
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
const isLoading = ref(true);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);
const honoraryStatusId = ref<number | null>(null); // Estatus del honorario (para ocultar botón en 15b / 15)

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

    // Guardar estatus del honorario (por ejemplo 14, 15, etc.)
    if (typeof message.status_id !== 'undefined' && message.status_id !== null) {
      honoraryStatusId.value = Number(message.status_id);
    }

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        branch_office_id: message.branch_office_id,
        honorary_reason_id: message.honorary_reason_id,
        employee_to_replace: message.employee_to_replace,
        foreigner_id: message.foreigner_id,
        replacement_employee_rut: message.replacement_employee_rut,
        replacement_employee_full_name: message.replacement_employee_full_name,
        email: message.email,
        start_date: message.start_date,
        end_date: message.end_date,
        region_id: message.region_id,
        commune_id: message.commune_id,
        address: message.address,
        bank_id: message.bank_id,
        account_type_id: message.account_type_id,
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
  const confirmation = confirm('¿Está seguro que quiere aceptar el honorario?');
  if (!confirmation) return; // Salir si el usuario cancela
  
  isLoading.value = true; // Activar loader
  alertMessage.value = '';
  const token = localStorage.getItem('accessToken');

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

  if (formData.value.email !== null) {
    fd.append('email', formData.value.email);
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

  if (formData.value.account_type_id !== null) {
    fd.append('account_type_id', formData.value.account_type_id);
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
    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/generate/' + honoraryId, fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    localStorage.setItem('accept_honorary_status', '1');

    router.push('/honoraries');
  } catch (error) {
    console.error('Error al guardar el honorario:', error);
    alert('Error al subir el archivo o guardar el honorario.');
  } finally {
    isLoading.value = false; // Desactivar loader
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
  console.log('Cambio de Región detectado, limpiando comuna.');
  formData.value.commune_id = null; // Restablece la comuna a null
  communes.value = []; // Limpia la lista de comunas visualmente
  getCommunes(); // Vuelve a cargar las comunas
};

const getBack = () => {
  router.push('/honoraries');
};

const route = useRoute();
const honoraryId = route.params.id as string;

onMounted(async () => {
  isLoading.value = true;
  
  try {
    // Cargar datos maestros primero
    await Promise.all([
      getBranchOffices(),
      getHonoraryReasons(),
      getRegions(),
      getCommunes(),
      getBanks()
    ]);
    
    // Luego cargar los datos del honorario
    await fetchHonoraryData(Number(honoraryId));
  } catch (error) {
    console.error('Error al cargar datos iniciales:', error);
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
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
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
                  :items="honorary_reasons.map(reason => ({ ...reason, id: Number(reason.id) }))"
                  item-title="honorary_reason"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == 2 || formData.honorary_reason_id == 3">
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
              <v-col cols="12" lg="6">
                <v-label class="mb-2">RUT del Trabajador</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Trabajador"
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
              <v-col cols="12" lg="6" v-if="formData.email">
                <v-label class="mb-2">Correo</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Correo"
                    variant="outlined"
                    density="comfortable"
                    aria-label="email"
                    type="email"
                    hide-details
                    v-model="formData.email"
                    readonly
                ></v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.start_date && formData.start_date !== null && formData.start_date !== 'None' && formData.start_date.trim() !== ''">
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
              <v-col cols="12" lg="6" v-if="formData.end_date && formData.end_date !== null && formData.end_date !== 'None' && formData.end_date.trim() !== ''">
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
                    :items="banks.map(bank => ({ ...bank, id: Number(bank.id) }))"
                    item-title="bank"
                    item-value="id"
                  ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Cuenta</v-label>
                <v-select
                    color="primary"
                    label="Tipo de Cuenta"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.account_type_id"
                    :items="account_types"
                    item-title="account_type"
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
              <v-col cols="12" lg="6" v-if="rol_id == 1 || rol_id == 2 || rol_id == 5">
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
                <v-label class="mb-2 d-flex align-center">
                  <span>Observaciones</span>
                  <v-tooltip location="top">
                    <template #activator="{ props }">
                      <span v-bind="props" class="ml-1" style="display: inline-flex; align-items: center;">
                        <SvgSprite name="custom-flag" style="width: 20px; height: 20px; cursor: pointer;" />
                      </span>
                    </template>
                    <span>
                      Detalle el pago del honorario. Ejemplo: trabajador Full-Time, apoyo vacaciones o licencia mídica, días trabajados, monto ofrecido, etc.
                    </span>
                  </v-tooltip>
                </v-label>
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
          <v-col
            cols="12"
            class="text-end"
            v-if="(rol_id == 1 || rol_id == 2 || rol_id == 5) && honoraryStatusId !== 15"
          >
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Aceptar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>


