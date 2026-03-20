<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Agregar Siniestro' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Formulario de Siniestro', disabled: false, href: '#' },
  { title: 'Agregar Siniestro', disabled: true, href: '#' }
]);
const sinister_types = ref([
  { value: 1, text: 'Robo completo del vehículo' },
  { value: 2, text: 'Daños al vehículo con robo de especias' },
  { value: 3, text: 'Daños al vehículo' },
]);
const answers = ref([
  { value: '1', text: 'Si' },
  { value: '2', text: 'No' }
]);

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

const formData = ref({
    branch_office_id: null as number | null,
    sinister_date: '',
    sinister_type_id: null as number | null,
    protected_area_id: null as number | null,
    registered_event_id: null as number | null,
    notified_security_id: null as number | null,
    denounced_authorities_id: null as number | null,
    client_rut: '',
    client_name: '',
    client_last_name: '',
    client_phone: '',
    client_email: '',
    brand: '',
    model: '',
    year: '',
    patent: '',
    color: '',
    description: '',
    file: null as File | null,
});

const alertMessage = ref('');
const branch_offices = ref([]);

const onFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  formData.value.file = input?.files ? input.files[0] : null;
};

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  const phoneStr = String(phone);
  return /^\d{9}$/.test(phoneStr);
};

const submitForm = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  // validación de los campos
  if (
    !formData.value.branch_office_id ||
    !formData.value.sinister_date ||
    !formData.value.sinister_type_id ||
    !formData.value.client_rut ||
    !formData.value.client_name ||
    !formData.value.client_last_name ||
    !formData.value.client_phone ||
    !formData.value.client_email ||
    (!formData.value.brand && formData.value.sinister_type_id == 1) ||
    (!formData.value.model && formData.value.sinister_type_id == 1) ||
    (!formData.value.year && formData.value.sinister_type_id == 1) ||
    (!formData.value.patent && formData.value.sinister_type_id == 1) ||
    (!formData.value.color && formData.value.sinister_type_id == 1) ||
    !formData.value.description
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!validateRut(formData.value.client_rut)) {
    alertMessage.value = 'El RUT ingresado no es válido.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!validatePhone(formData.value.client_phone)) {
    alertMessage.value = 'El teléfono debe tener exactamente 9 dígitos numíricos.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!validateEmail(formData.value.client_email)) {
    alertMessage.value = 'El correo electrónico no tiene un formato válido.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const fd = new FormData();
  fd.append('branch_office_id', formData.value.branch_office_id.toString());
  fd.append('sinister_date', formData.value.sinister_date);
  fd.append('sinister_type_id', formData.value.sinister_type_id.toString());
  fd.append('protected_area_id', formData.value.protected_area_id ? formData.value.protected_area_id.toString() : '');
  fd.append('registered_event_id', formData.value.registered_event_id ? formData.value.registered_event_id.toString() : '');
  fd.append('notified_security_id', formData.value.notified_security_id ? formData.value.notified_security_id.toString() : '');
  fd.append('denounced_authorities_id', formData.value.denounced_authorities_id ? formData.value.denounced_authorities_id.toString() : '');
  fd.append('client_rut', formData.value.client_rut);
  fd.append('client_name', formData.value.client_name);
  fd.append('client_last_name', formData.value.client_last_name);
  fd.append('client_phone', formData.value.client_phone);
  fd.append('client_email', formData.value.client_email);
  fd.append('brand', formData.value.brand);
  fd.append('model', formData.value.model);
  fd.append('year', formData.value.year.toString());
  fd.append('patent', formData.value.patent);
  fd.append('color', formData.value.color);
  fd.append('description', formData.value.description);

  if (formData.value.file) {
    fd.append('support', formData.value.file);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    localStorage.setItem('create_sinister_status', '1');

    router.push('/sinisters');
  } catch (error) {
    console.error('Error al guardar el siniestro:', error);
    alert('Error al subir el archivo o guardar el siniestro.');
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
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

onMounted(() => {
  getBranchOffices();
});

const getBack = () => {
  router.push('/sinisters');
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
                  v-model="formData.sinister_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Siniestro</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Semestre"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.sinister_type_id"
                  :items="sinister_types"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Marca</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Marca"
                  density="comfortable"
                  aria-label="brand"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.brand"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Modelo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Modelo"
                  density="comfortable"
                  aria-label="model"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.model"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Año</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Año"
                  density="comfortable"
                  aria-label="year"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.year"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Patente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Patente"
                  density="comfortable"
                  aria-label="patent"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.patent"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Color</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Color"
                  density="comfortable"
                  aria-label="color"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.color"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">descripción</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="descripción"
                  density="comfortable"
                  aria-label="description"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.description"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿El vehículo estaba estacionado dentro de un área protegida (con cámaras, guardias, etc.)?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.protected_area_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿En caso de haber cámaras de seguridad, esta registrí el evento?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.registered_event_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿Se notificí al personal de seguridad del mandante?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.notified_security_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿Se presentí denuncia ante las autoridades?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.denounced_authorities_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Cliente"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.client_rut"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Nombre del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre del Cliente"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client_name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Apellido del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Apellido del Cliente"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client_last_name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Teléfono del Cliente (Ejemplo: 935887245)</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono del Cliente"
                  density="comfortable"
                  aria-label="client_phone"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.client_phone"
                  :rules="[
                      v => !!v || 'El teléfono es obligatorio',
                      v => /^\d{9}$/.test(v) || 'Debe tener exactamente 9 dígitos',
                    ]"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Correo del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo del Cliente"
                  density="comfortable"
                  aria-label="client_email"
                  variant="outlined"
                  type="email"
                  hide-details
                  v-model="formData.client_email"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Subir Foto</v-label>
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

<style scoped>
.wrap-text {
  white-space: normal !important;
  word-wrap: break-word;
}
</style>


