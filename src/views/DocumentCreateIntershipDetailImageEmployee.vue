<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Pasantía' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Pasantías', disabled: false, href: '#' },
  { title: 'Crear Pasantía', disabled: true, href: '#' }
]);
const answers = ref([
  { value: '1', text: 'Cumple' },
  { value: '2', text: 'No Cumple' },
  { value: '3', text: 'No Aplica' }
]);

const formData = ref({
  branch_office_id: null as number | null,
  observations: {} as Record<string, string | null>,
  answers: {} as Record<string, string | null>,
  files: {} as Record<string, File | null>
});

const branch_offices = ref([]);
const isSubmitting = ref(false);
const alertMessage = ref('');
const showSessionModal = ref(false);
const timeRemaining = ref(0);
const accessToken = ref('');
const expiresIn = ref(0);
const expiresAt = ref('');

const evaluationItems = ref([
  {
    category: 'Imagen del Colaborador',
    items: [
      'Uso de polera institucional',
      'Uso de credencial institucional',
      'Uso de pantalón Negro',
      'Uso de polar institucional',
      'Uso de zapato de seguridad'
    ]
  }
]);

const checkTimeRemaining = () => {
  const expiresAt = localStorage.getItem('expiresAt');
  if (expiresAt) {
    const remainingTime = Number(expiresAt) - Date.now();
    timeRemaining.value = remainingTime;

    // Si quedan menos de 5 minutos, mostrar el modal
    if (remainingTime < 5 * 60 * 1000 && remainingTime > 0) {
      showSessionModal.value = true;
    }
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

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const checkTokenExpiration = () => {
  const storedExpiresAt = localStorage.getItem('expiresAt');
  if (storedExpiresAt) {
    const expiresAt = Number(storedExpiresAt);
    if (Date.now() > expiresAt) {
      // Si el token ha expirado, redirigir al login
      localStorage.clear(); // Limpiar almacenamiento local
      router.push('/login'); // O cualquier otra ruta de login
    }
  }
};

const submitForm = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;

  if (!formData.value.branch_office_id) {
    alertMessage.value = 'Debe seleccionar una sucursal.';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    isSubmitting.value = false;
    return;
  }

  // Validar que todas las preguntas tengan respuesta
  for (const section of evaluationItems.value) {
    for (const label of section.items) {
      const answer = formData.value.answers[label];
      if (!answer) {
        alertMessage.value = `Falta seleccionar "Cumple" o "No Cumple" en: "${label}".`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        isSubmitting.value = false;
        return;
      }

      if (answer === '1' && !formData.value.files[label]) {
        alertMessage.value = `Debe adjuntar una foto para: "${label}" porque seleccioní "Cumple".`;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        isSubmitting.value = false;
        return;
      }
    }
  }

  const token = localStorage.getItem('accessToken');
  const form = new FormData();

  form.append('branch_office_id', String(formData.value.branch_office_id));

  const questions: number[] = [];
  const answers: number[] = [];
  const observations: (string | null)[] = [];
  const fileList: (File | null)[] = [];

  const keys = Object.keys(formData.value.answers);

  keys.forEach((key, index) => {
    const question = index + 1;
    const answer = formData.value.answers[key];
    const observation = formData.value.observations[key];
    const file = formData.value.files[key];

    questions.push(question);
    answers.push(Number(answer));
    observations.push(observation || null);
    fileList.push(file || null); // Asegura que si no hay archivo, se agregue null
  });

  // Igualar la longitud de todos los arrays con null si falta alguno
  const maxLength = Math.max(questions.length, answers.length, observations.length, fileList.length);

  while (questions.length < maxLength) questions.push(null);
  while (answers.length < maxLength) answers.push(null);
  while (observations.length < maxLength) observations.push(null);
  while (fileList.length < maxLength) fileList.push(null);

  for (let i = 0; i < maxLength; i++) {
    form.append('questions', questions[i]);
    form.append('answers', answers[i]);
    if (observations[i] !== null) {
      form.append('observations', observations[i]);
    } else {
      form.append('observations', ''); // Puede ser directamente '' si el backend lo prefiere
    }
    // Crear un archivo vacío para rellenar los espacios vacíos
    if (fileList[i] === null) {
      const emptyFile = new File([], `empty-file.jpg`, { type: 'image/jpeg' });
      form.append('files', emptyFile);
    } else {
      form.append('files', fileList[i]);
    }
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/interships/store', form, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      }
    });

    console.log('Pasantía guardada con éxito:', response.data);
    router.push('/interships');
  } catch (error: any) {
    console.error('Error al guardar la pasantía:', error);
    alertMessage.value = 'Hubo un error al guardar. Intóntelo nuevamente.';
  } finally {
    isSubmitting.value = false;
  }
};

const getBack = () => {
  router.push('/interships');
};

const extendSession = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.post(
      'http://127.0.0.1:8000/api/authentications/refresh',
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    // Actualizar token y expiración
    accessToken.value = response.data.access_token;
    expiresIn.value = Number(response.data.expires_in);
    expiresAt.value = (Date.now() + expiresIn.value * 1000).toString();

    localStorage.setItem('accessToken', accessToken.value);
    localStorage.setItem('expiresIn', expiresIn.value.toString());
    localStorage.setItem('expiresAt', expiresAt.value.toString());

    showSessionModal.value = false;
  } catch (error) {
    console.error('Error al extender la sesión', error);
    logout();
  }
};

const logout = () => {
  localStorage.clear(); // Limpiar todo el almacenamiento local
  router.push('/login'); // Redirigir a la página de login
};

onMounted(() => {
  getBranchOffices();
  checkTokenExpiration();
  checkTimeRemaining();
  setInterval(checkTimeRemaining, 60 * 1000); // Verificar cada minuto si el token está por expirar
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">{{ alertMessage }}</v-alert>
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
                <v-col cols="12" lg="3">
                  <v-text-field
                    color="primary"
                    label="Observaciones"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.observations[label]"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" lg="2">
                  <v-file-input
                    v-model="formData.files[label]"
                    label="Adjuntar archivo"
                    accept=".jpg,.png,.pdf"
                    outlined
                    dense
                  ></v-file-input>
                </v-col>
              </v-row>
            </template>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm" :disabled="isSubmitting">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
  <v-dialog v-model="showSessionModal" max-width="500px">
    <v-card>
      <v-card-title class="whitespace-normal text-wrap text-sm">
        Tu sesión está a punto de expirar. ¿Deseas mantenerla activa?
      </v-card-title>

      <v-divider class="my-2"></v-divider>

      <v-card-actions class="justify-end">
        <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="extendSession">
          Sí, mantener sesión
        </v-btn>
        <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="logout">
          No, cerrar sesión
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

</template>

<style scoped lang="scss">
  .text-sm {
    font-size: 0.875rem;
  }
</style>


