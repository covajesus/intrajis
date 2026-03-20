<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoading = ref(false);

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Pasantía de Trabajador' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Pasantías', disabled: false, href: '#' },
  { title: 'Crear Pasantía de Trabajador', disabled: true, href: '#' }
]);
const answers = ref([
  { value: '1', text: 'Cumple' },
  { value: '2', text: 'No Cumple' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  employee_name: '',
  observation: '',
  file: null as File | null,
  answers: {} as Record<string, string | null>
});

const branch_offices = ref([]);
const alertMessage = ref('');

const evaluationItems = ref([
  {
    category: 'Imagen del Colaborador',
    items: [
      'Uso de polera institucional',
      'Uso de credencial institucional',
      'Uso de pantalón Negro',
      'Uso de polar institucional',
      'Uso de zapato de seguridad',
      '¿Colaboradores están enrolados?',
      '¿Tiene descargada la aplicación de Buk?'
    ]
  }
]);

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

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  isLoading.value = true;

  if (!formData.value.branch_office_id) {
    alertMessage.value = 'Debe seleccionar una sucursal.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    isLoading.value = false;
    return;
  }

  // Validar que todas las preguntas tengan respuesta
  for (const section of evaluationItems.value) {
    for (const label of section.items) {
      const answer = formData.value.answers[label];
      if (!answer) {
        alertMessage.value = `Falta seleccionar "Cumple" o "No Cumple" en: "${label}".`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        isLoading.value = false;
        return;
      }
    }
  }

  const token = localStorage.getItem('accessToken');
  const form = new FormData();

  form.append('branch_office_id', String(formData.value.branch_office_id));
  form.append('employee_name', formData.value.employee_name);
  form.append('observation', formData.value.observation || '');

  // Procesar preguntas y respuestas
  const questions: number[] = [];
  const answersList: number[] = [];

  const keys = Object.keys(formData.value.answers);

  keys.forEach((key, index) => {
    questions.push(index + 1);
    answersList.push(Number(formData.value.answers[key]));
  });

  questions.forEach(q => form.append('questions', q.toString()));
  answersList.forEach(a => form.append('answers', a.toString()));

  // Adjuntar archivo único
  if (formData.value.file) {
    form.append('file', formData.value.file);
  } else {
    const emptyFile = new File([], `empty-file.jpg`, { type: 'image/jpeg' });
    form.append('file', emptyFile);
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/employee_interships/store', form, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    console.log('Pasantía guardada con éxito:', response.data);
    router.push('/employees_interships');
  } catch (error: any) {
    console.error('Error al guardar la pasantía:', error);
    alertMessage.value = 'Hubo un error al guardar. Intóntelo nuevamente.';
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/employees_interships');
};

onMounted(() => {
  getBranchOffices();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">{{ alertMessage }}</v-alert>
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">¿En cuál sucursal estás haciendo la pasantía?</v-label>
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
                ></v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Nombre del Trabajador</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre del Trabajador"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.employee_name"
                >
                </v-text-field>
              </v-col>
            </v-row>
            <template v-for="(section, index) in evaluationItems" :key="index">
              <br />
              <v-divider></v-divider>
              <br />
              <h2 class="mt-4">{{ section.category }}</h2>
              <br />
              <v-row v-for="(label, idx) in section.items" :key="idx">
                <v-col cols="12" lg="5">
                  <v-label class="mb-2">{{ label }}</v-label>
                </v-col>
                <v-col cols="12" lg="2">
                  <v-select
                    color="primary"
                    label="- Seleccionar -"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.answers[label]"
                    :items="answers"
                    item-title="text"
                    item-value="value"
                  ></v-select>
                </v-col>
              </v-row>
              <br />
              <v-divider></v-divider>
              <br />
              <v-row>
                <v-col cols="12" lg="6">
                  <v-text-field
                    color="primary"
                    label="Observaciones"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.observation"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-file-input v-model="formData.file" label="Adjuntar archivo" accept=".jpg,.png,.pdf" outlined dense></v-file-input>
                </v-col>
              </v-row>
            </template>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped lang="scss">
.text-sm {
  font-size: 0.875rem;
}
</style>


