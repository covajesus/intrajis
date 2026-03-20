<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Honorario' });
const breadcrumbs = ref([
  { title: 'Honorario', disabled: false, href: '#' },
  { title: 'Crear Honorario', disabled: true, href: '#' }
]);

const isLoading = ref(false);

const answers = ref([
  { value: '1', text: 'Si (Emite Boleta SII)' },
  { value: '2', text: 'No (RUT a Pago)' }
]);

const honorary_types = ref([
  { value: '1', text: 'Part-Time' },
  { value: '2', text: 'Full-Time' }
]);

const account_types = ref([
  { id: '1', account_type: 'RUT' },
  { id: '2', account_type: 'Corriente' },
  { id: '3', account_type: 'Vista' },
]);

const formData = ref({
  branch_office_id: null as number | null,
  honorary_reason_id: null as string | null,
  employee_to_replace: null as string | null,
  account_type_id: null as string | null,
  foreigner_id: null as string | null,
  replacement_employee_rut: null as string | null,
  replacement_employee_full_name: null as string | null,
  email: null as string | null,
  start_date: null as string | null,
  end_date: null as string | null,
  region_id: null as number | null,
  commune_id: null as number | null,
  address: null as string | null,
  bank_id: null as string | null,
  account_number: '',
  schedule_id: null as string | null,
  observation: ''
});

const branch_offices = ref([]);
const honorary_reasons = ref([]);
const alertMessage = ref('');
const regions = ref([]);
const communes = ref([]);
const banks = ref([]);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

// función para validar RUT chileno
const validateRut = (rut: string | null): boolean => {
  if (!rut) return false;

  // Eliminar puntos y guión
  const cleanRut = rut.replace(/[.-]/g, '');
  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1).toUpperCase();

  if (!/^\d+$/.test(body) || (!/^\d|K$/.test(dv))) {
    return false;
  }

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const calculatedDv = 11 - (sum % 11);
  const expectedDv = calculatedDv === 11 ? '0' : calculatedDv === 10 ? 'K' : calculatedDv.toString();

  return dv === expectedDv;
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

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';
  const token = localStorage.getItem('accessToken');

   if (!formData.value.branch_office_id) {
    alertMessage.value = 'La sucursal es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.honorary_reason_id) {
    alertMessage.value = 'El motivo es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.foreigner_id) {
    alertMessage.value = 'Debe seleccionar si el trabajador tiene RUT.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.replacement_employee_rut) {
    alertMessage.value = 'El RUT del trabajador es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.replacement_employee_full_name) {
    alertMessage.value = 'El nombre completo del trabajador es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.email) {
    alertMessage.value = 'El correo es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.start_date && (formData.value.honorary_reason_id == '1' || formData.value.honorary_reason_id == '2' || formData.value.honorary_reason_id == '3')) {
    alertMessage.value = 'La fecha de inicio es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.end_date && (formData.value.honorary_reason_id == '1' || formData.value.honorary_reason_id == '2' || formData.value.honorary_reason_id == '3')) {
    alertMessage.value = 'La fecha de fin es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (formData.value.region_id != 0) {
    if (!formData.value.region_id) {
      alertMessage.value = 'La Región es requerida.';
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      isLoading.value = false;
      return;
    }
  }
  if (!formData.value.commune_id) {
    alertMessage.value = 'La comuna es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.address) {
    alertMessage.value = 'La dirección es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.bank_id) {
    alertMessage.value = 'El banco es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.account_type_id) {
    alertMessage.value = 'El tipo de cuenta es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.account_number) {
    alertMessage.value = 'El número de cuenta es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }
  if (!formData.value.schedule_id) {
    alertMessage.value = 'El tipo de honorario es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }

  if (!formData.value.replacement_employee_rut || !validateRut(formData.value.replacement_employee_rut)) {
    alertMessage.value = 'El RUT ingresado no es válido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    isLoading.value = false;
    return;
  }

  const fd = new FormData();

  if (formData.value.branch_office_id !== null) {
    fd.append('branch_office_id', formData.value.branch_office_id.toString());
  }

  if (formData.value.honorary_reason_id !== null) {
    fd.append('honorary_reason_id', formData.value.honorary_reason_id);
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

  if (formData.value.observation !== null) {
    fd.append('observation', formData.value.observation);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    localStorage.setItem('create_honorary_status', '1');

    router.push('/honoraries');
  } catch (error) {
    console.error('Error al guardar el honorario:', error);
    alert('Error al subir el archivo o guardar el honorario.');
  } finally {
    isLoading.value = false;
  }
};

const validateEmployeeRut = async () => {
  alertMessage.value = '';

  if (!formData.value.replacement_employee_rut) {
    return;
  }

  // Validar formato del RUT primero
  if (!validateRut(formData.value.replacement_employee_rut)) {
    alertMessage.value = 'El RUT ingresado no es válido.';
    return;
  }

  const token = localStorage.getItem('accessToken');

  try {
    // Asegurar que las opciones de motivos estén cargadas
    if (honorary_reasons.value.length === 0) {
      await getHonoraryReasons();
    }

    // Consultar datos previos del trabajador por RUT
    const dataResponse = await axios.get(`http://127.0.0.1:8000/api/honoraries/get_data_by_rut/${formData.value.replacement_employee_rut}`, {
      headers: { 
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const response = dataResponse.data.message;
    
    // Si hay datos previos, pre-llenar los campos
    if (response && response.status === 'found_past' && response.data) {
      const previousData = response.data;
      
      if (previousData.branch_office_id) {
        formData.value.branch_office_id = previousData.branch_office_id;
      }
      if (previousData.honorary_reason_id) {
        // Agregar log para debug
        console.log('previousData.honorary_reason_id:', previousData.honorary_reason_id);
        console.log('honorary_reasons.value:', honorary_reasons.value);
        console.log('honorary_reasons estructura:', JSON.stringify(honorary_reasons.value, null, 2));
        
        // Buscar el elemento específico - los IDs son strings en el array
        const foundReason = honorary_reasons.value.find((reason: any) => reason.id === String(previousData.honorary_reason_id));
        console.log('foundReason:', foundReason);
        
        // Usar nextTick para asegurar que el DOM se actualice
        await nextTick();
        
        // Asignar como string para que coincida con los IDs del array
        const reasonId = String(previousData.honorary_reason_id);
        formData.value.honorary_reason_id = reasonId;
        
        console.log('formData.honorary_reason_id después de asignar:', formData.value.honorary_reason_id);
        
        // Si aún no funciona, intentar con null y luego asignar
        setTimeout(() => {
          formData.value.honorary_reason_id = null;
          setTimeout(() => {
            formData.value.honorary_reason_id = reasonId;
            console.log('Valor final después de reset:', formData.value.honorary_reason_id);
          }, 50);
        }, 50);
      }
      if (previousData.schedule_id) {
        formData.value.schedule_id = previousData.schedule_id.toString();
      }
      if (previousData.replacement_employee_full_name) {
        formData.value.replacement_employee_full_name = previousData.replacement_employee_full_name;
      }
      if (previousData.email !== null && previousData.email !== undefined && previousData.email !== 'None' && previousData.email.trim() !== '') {
        formData.value.email = previousData.email;
      }
      if (previousData.region_id !== null && previousData.region_id !== undefined) {
        formData.value.region_id = previousData.region_id;
        // Cargar comunas de la región
        await getCommunes();
      }
      if (previousData.commune_id) {
        formData.value.commune_id = previousData.commune_id;
      }
      if (previousData.address) {
        formData.value.address = previousData.address;
      }
      if (previousData.bank_id) {
        formData.value.bank_id = previousData.bank_id.toString();
      }
      if (previousData.account_type_id) {
        formData.value.account_type_id = previousData.account_type_id.toString();
      }
      if (previousData.account_number) {
        formData.value.account_number = previousData.account_number;
      }
      if (previousData.foreigner_id) {
        formData.value.foreigner_id = previousData.foreigner_id.toString();
      }
    }

    // Validar si ya existe una boleta en el periodo actual
    const fd = new FormData();
    fd.append('replacement_employee_rut', formData.value.replacement_employee_rut);
    fd.append('added_date', new Date().toISOString());

    const validateResponse = await axios.post('http://127.0.0.1:8000/api/honoraries/validate', fd, {
      headers: { 
        'Content-Type': 'multipart/form-data',
        Authorization: `Bearer ${token}`
      }
    });

    if (validateResponse.data.message == 1) {
      alertMessage.value = 'Ya se encuentra una boleta de honorarios generada en el periodo en curso para este RUT.';
    }

  } catch (error: any) {
    console.error('Error al obtener datos del trabajador:', error);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
    
    // Si no encuentra datos previos, solo hacer la validación de duplicados
    try {
      const fd = new FormData();
      fd.append('replacement_employee_rut', formData.value.replacement_employee_rut);
      fd.append('added_date', new Date().toISOString());

      const validateResponse = await axios.post('http://127.0.0.1:8000/api/honoraries/validate', fd, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });

      if (validateResponse.data.message == 1) {
        alertMessage.value = 'Ya se encuentra una boleta de honorarios generada en el periodo en curso para este RUT.';
      }
    } catch (validateError) {
      console.error('Error al validar el RUT:', validateError);
    }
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

const getCommunes = async (regionId?: number) => {
  const selectedRegionId = regionId || formData.value.region_id;
  
  if (selectedRegionId != null) {
    try {
      const response = await axios.get(
        `http://127.0.0.1:8000/api/communes/${selectedRegionId}`,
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
        {},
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
  formData.value.commune_id = null;
  communes.value = [];
  getCommunes();
};

const getBack = () => {
  router.push('/honoraries');
};

// reason ids (adjust according to your real data)
const reason_vacation = 2;
const reason_medical_leave = 3;
const reason_branch_support = '1'; // Ajusta este valor si el id real de "Apoyo a Sucursal" es diferente

onMounted(() => {
  getBranchOffices();
  getHonoraryReasons();
  getRegions();
  getCommunes();
  getBanks();
});

watch(
  () => formData.value.region_id,
  (newRegionId: number | null) => {
    console.log('Región cambiada (watch):', newRegionId);
    if (newRegionId) {
      getCommunes(newRegionId);
    }
  }
);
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
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == '2' || formData.honorary_reason_id == '3'">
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
                    :disabled="formData.honorary_reason_id === reason_branch_support"
                />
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
                  @blur="validateEmployeeRut"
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
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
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
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == '1' || formData.honorary_reason_id == '2' || formData.honorary_reason_id == '3'">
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
              <v-col cols="12" lg="6" v-if="formData.honorary_reason_id == '1' || formData.honorary_reason_id == '2' || formData.honorary_reason_id == '3'">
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
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Solicitar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


