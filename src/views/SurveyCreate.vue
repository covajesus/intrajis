<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// RUTs permitidos para acceder a Encuestas
const allowedRutsForSurveys = ['27141399-8', '11111111-1', '10033721-5'];

// Función para verificar si el usuario puede acceder a Encuestas
const canAccessSurveys = (): boolean => {
  const userRut = localStorage.getItem('userRut');
  if (!userRut) return false;
  return allowedRutsForSurveys.includes(userRut);
};

// Función para hacer logout
const forceLogout = () => {
  localStorage.clear();
  window.location.href = '/auth/login1';
};

const page = ref({ title: 'Crear Encuesta' });
const breadcrumbs = ref([
  { title: 'Encuestas', disabled: false, href: '/surveys' },
  { title: 'Crear Encuesta', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const alertMessage = ref<string>('');

const formData = ref({
  title: '' as string,
  description: '' as string,
  questions: [] as Array<{
    id: number;
    question: string;
    field_type: string;
    options?: string[];
  }>
});

const fieldTypes = [
  { value: 'text', label: 'Input Text' },
  { value: 'select', label: 'Select' },
  { value: 'radio', label: 'Radio Button' },
  { value: 'checkbox', label: 'Checkbox' }
];

let questionIdCounter = 1;

const addQuestion = () => {
  formData.value.questions.push({
    id: questionIdCounter++,
    question: '',
    field_type: 'text',
    options: []
  });
};

const removeQuestion = (index: number) => {
  formData.value.questions.splice(index, 1);
};

const addOption = (questionIndex: number) => {
  if (!formData.value.questions[questionIndex].options) {
    formData.value.questions[questionIndex].options = [];
  }
  formData.value.questions[questionIndex].options!.push('');
};

const removeOption = (questionIndex: number, optionIndex: number) => {
  if (formData.value.questions[questionIndex].options) {
    formData.value.questions[questionIndex].options!.splice(optionIndex, 1);
  }
};

const submitForm = async () => {
  if (!formData.value.title || !formData.value.description) {
    alertMessage.value = 'El título y la descripción son obligatorios';
    return;
  }

  if (formData.value.questions.length === 0) {
    alertMessage.value = 'Debes agregar al menos una pregunta';
    return;
  }

  // Validar que todas las preguntas tengan texto
  for (let i = 0; i < formData.value.questions.length; i++) {
    const question = formData.value.questions[i];
    if (!question.question) {
      alertMessage.value = `La pregunta ${i + 1} debe tener un texto`;
      return;
    }
    
    // Validar opciones para select, radio y checkbox
    if (['select', 'radio', 'checkbox'].includes(question.field_type)) {
      if (!question.options || question.options.length === 0) {
        alertMessage.value = `La pregunta ${i + 1} (${fieldTypes.find(ft => ft.value === question.field_type)?.label}) debe tener al menos una opción`;
        return;
      }
      
      // Validar que todas las opciones tengan texto
      const emptyOptions = question.options.some(opt => !opt || opt.trim() === '');
      if (emptyOptions) {
        alertMessage.value = `La pregunta ${i + 1} tiene opciones vacías`;
        return;
      }
    }
  }

  isLoading.value = true;
  alertMessage.value = '';

  try {
    const token = localStorage.getItem('accessToken');
    const payload = {
      title: formData.value.title,
      description: formData.value.description,
      questions: formData.value.questions.map((q, index) => ({
        question: q.question,
        field_type: q.field_type,
        order: index + 1,
        options: q.options && q.options.length > 0 
          ? q.options.map((opt, optIndex) => ({
              option_text: opt,
              order: optIndex + 1
            }))
          : []
      }))
    };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/surveys/',
      payload,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    if (response.data.message && response.data.message.status !== 'error') {
      localStorage.setItem('create_survey_status', '1');
      router.push('/surveys');
    } else {
      alertMessage.value = response.data.message?.message || 'Error al crear la encuesta';
    }
  } catch (error: unknown) {
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al crear la encuesta:', error);
      alertMessage.value = 'Error al crear la encuesta';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/surveys');
};

onMounted(() => {
  // Verificar si el usuario tiene acceso a Encuestas
  if (!canAccessSurveys()) {
    // Hacer logout automático si no tiene acceso
    forceLogout();
    return;
  }
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="alertMessage" :type="alertMessage.includes('Error') ? 'error' : 'warning'">
      {{ alertMessage }}
    </v-alert>

    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos de la Encuesta</h5>
          </div>
          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <!-- Título -->
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Título de la Encuesta</v-label>
                <v-text-field
                  v-model="formData.title"
                  label="Título"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Descripción -->
              <v-col cols="12" lg="12">
                <v-label class="mb-2">Descripción</v-label>
                <v-textarea
                  v-model="formData.description"
                  label="Descripción"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  rows="3"
                  hide-details
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <!-- Sección de Preguntas -->
        <v-card variant="outlined" rounded="lg" class="mt-4">
          <div class="pa-5">
            <div class="d-flex justify-space-between align-center">
              <h5 class="text-subtitle-1 mb-0">Preguntas</h5>
              <v-btn color="primary" rounded="md" variant="flat" @click="addQuestion">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar Pregunta
              </v-btn>
            </div>
          </div>
          <v-divider></v-divider>
          <v-card-text>
            <div v-if="formData.questions.length === 0" class="text-center py-8 text-medium-emphasis">
              No hay preguntas agregadas. Haz clic en "Agregar Pregunta" para comenzar.
            </div>

            <v-card
              v-for="(question, index) in formData.questions"
              :key="question.id"
              variant="outlined"
              class="mb-4"
            >
              <v-card-text>
                <div class="d-flex justify-space-between align-start mb-4">
                  <h6 class="text-subtitle-2">Pregunta {{ index + 1 }}</h6>
                  <v-btn
                    color="error"
                    variant="text"
                    icon
                    size="small"
                    @click="removeQuestion(index)"
                  >
                    <SvgSprite name="custom-trash-fill" style="width: 18px; height: 18px" />
                  </v-btn>
                </div>

                <v-row>
                  <!-- Texto de la pregunta -->
                  <v-col cols="12" lg="12">
                    <v-label class="mb-2">Texto de la Pregunta</v-label>
                    <v-text-field
                      v-model="question.question"
                      label="Escribe la pregunta"
                      color="primary"
                      density="comfortable"
                      variant="outlined"
                      hide-details
                    />
                  </v-col>

                  <!-- Tipo de campo -->
                  <v-col cols="12" lg="6">
                    <v-label class="mb-2">Tipo de Campo</v-label>
                    <v-select
                      v-model="question.field_type"
                      :items="fieldTypes"
                      item-title="label"
                      item-value="value"
                      label="Selecciona el tipo de campo"
                      color="primary"
                      density="comfortable"
                      variant="outlined"
                      hide-details
                    />
                  </v-col>

                  <!-- Opciones para select, radio y checkbox -->
                  <v-col v-if="['select', 'radio', 'checkbox'].includes(question.field_type)" cols="12" lg="12">
                    <v-label class="mb-2">Opciones</v-label>
                    <v-card variant="outlined" class="pa-3">
                      <div
                        v-for="(option, optIndex) in question.options"
                        :key="optIndex"
                        class="d-flex align-center mb-2"
                      >
                        <v-text-field
                          v-model="question.options![optIndex]"
                          :label="`Opción ${optIndex + 1}`"
                          color="primary"
                          density="comfortable"
                          variant="outlined"
                          hide-details
                          class="mr-2"
                        />
                        <v-btn
                          color="error"
                          variant="text"
                          icon
                          size="small"
                          @click="removeOption(index, optIndex)"
                        >
                          <SvgSprite name="custom-close-circle-outline" style="width: 18px; height: 18px" />
                        </v-btn>
                      </div>
                      <v-btn
                        color="primary"
                        variant="outlined"
                        size="small"
                        @click="addOption(index)"
                      >
                        <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                        Agregar Opción
                      </v-btn>
                    </v-card>
                  </v-col>
                </v-row>
              </v-card-text>
            </v-card>
          </v-card-text>
        </v-card>

        <v-col cols="12" class="text-end mt-4">
          <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
            <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
            Guardar
          </v-btn>
          <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
            <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
            Cancelar
          </v-btn>
        </v-col>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
