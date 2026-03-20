<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import { useTheme } from 'vuetify';

const router = useRouter();
const route = useRoute();
const theme = useTheme();

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Resultados de Encuesta' });
const breadcrumbs = ref([
  { title: 'Encuestas', disabled: false, href: '/surveys' },
  { title: 'Resultados', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const alertMessage = ref<string>('');

interface Question {
  id: number;
  question: string;
  field_type: string;
  order: number;
  options?: Array<{ id: number; option_text: string; order: number }>;
}

interface Answer {
  id: number;
  question_id: number;
  answer_text: string | null;
  option_id: number | null;
  created_at?: string | null;
}

const survey = ref<{
  id: number;
  title: string;
  description: string;
} | null>(null);

const questions = ref<Question[]>([]);
const answers = ref<Answer[]>([]);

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

const getSurveyData = async () => {
  isLoading.value = true;
  const surveyId = route.params.id;
  const token = localStorage.getItem('accessToken');

  try {
    // Obtener datos de la encuesta y preguntas
    const surveyResponse = await axios.get(
      `http://127.0.0.1:8000/api/surveys/${surveyId}`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    const surveyData = surveyResponse.data.message;
    
    survey.value = {
      id: surveyData.id,
      title: surveyData.title,
      description: surveyData.description
    };
    questions.value = surveyData.questions || [];

    // Obtener respuestas usando el endpoint correcto
    const responsesResponse = await axios.get(
      `http://127.0.0.1:8000/api/surveys/${surveyId}/responses`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    const responsesData = responsesResponse.data.message;
    // El endpoint devuelve un array directamente: [{id, question_id, answer_text, option_id, created_at}, ...]
    if (Array.isArray(responsesData)) {
      answers.value = responsesData;
    } else if (responsesData && responsesData.status !== 'error') {
      answers.value = [];
    } else {
      answers.value = [];
    }
  } catch (error: unknown) {
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener los datos de la encuesta:', error);
      alertMessage.value = 'Error al cargar los datos de la encuesta';
    }
  } finally {
    isLoading.value = false;
  }
};

// Función para obtener respuestas de una pregunta
const getQuestionAnswers = (questionId: number) => {
  const filtered = answers.value.filter(a => a.question_id === questionId);
  console.log(`Respuestas para pregunta ${questionId}:`, filtered);
  return filtered;
};

/** Cantidad de personas que respondieron esta pregunta (por envío en checkbox: agrupa por created_at al segundo). */
const getRespondentCountForQuestion = (question: Question): number => {
  const rows = getQuestionAnswers(question.id);
  if (rows.length === 0) return 0;
  if (question.field_type === 'checkbox') {
    const buckets = rows.map((a) => {
      const t = a.created_at;
      if (!t) return `row:${a.id}`;
      return t.length >= 19 ? t.slice(0, 19) : t;
    });
    return new Set(buckets).size;
  }
  return rows.length;
};

// Función para generar datos del gráfico según el tipo de pregunta
const getChartData = (question: Question) => {
  const questionAnswers = getQuestionAnswers(question.id);

  console.log(`getChartData para pregunta ${question.id}:`, {
    field_type: question.field_type,
    respuestas: questionAnswers.length,
    opciones: question.options?.length || 0
  });

  if (question.field_type === 'text') {
    // Para input text, mostrar lista de respuestas
    return {
      type: 'text',
      answers: questionAnswers.map(a => a.answer_text).filter(Boolean)
    };
  } else {
    // Para select, radio, checkbox - contar opciones seleccionadas
    const optionCounts: { [key: number]: number } = {};
    
    questionAnswers.forEach(answer => {
      if (answer.option_id) {
        optionCounts[answer.option_id] = (optionCounts[answer.option_id] || 0) + 1;
      }
    });

    console.log(`  -> optionCounts:`, optionCounts);

    // Personas que respondieron la pregunta (checkbox: grupos por segundo de created_at)
    const totalResponses = getRespondentCountForQuestion(question);
    
    const labels: string[] = [];
    const data: number[] = [];
    const percentages: number[] = [];

    if (question.options && question.options.length > 0) {
      question.options.forEach(option => {
        labels.push(option.option_text);
        const count = optionCounts[option.id] || 0;
        const percentage = totalResponses > 0 ? (count / totalResponses) * 100 : 0;
        data.push(count);
        percentages.push(percentage);
        console.log(`  -> Opción ${option.id} (${option.option_text}): ${count} respuestas (${percentage.toFixed(1)}%)`);
      });
    }

    const result = {
      type: 'chart',
      labels,
      data,
      percentages,
      totalResponses
    };
    
    console.log(`  -> Resultado final:`, result);
    return result;
  }
};

// Generar array de colores para los gráficos
const generateColors = (count: number): string[] => {
  const colorPalette = [
    '#5D87FF', // primary blue
    '#49BEFF', // info cyan
    '#13DEB9', // success teal
    '#FFAE1F', // warning orange
    '#FA896B', // error coral
    '#539BFF', // light blue
    '#02B3A9', // teal
    '#FFB70F', // yellow
    '#E83E8C', // pink
    '#6F42C1', // purple
    '#20C997', // green
    '#FD7E14', // orange
    '#6C757D', // gray
    '#0D6EFD', // blue
    '#198754', // dark green
  ];
  
  // Repetir la paleta si necesitamos más colores
  const colors: string[] = [];
  for (let i = 0; i < count; i++) {
    colors.push(colorPalette[i % colorPalette.length]);
  }
  return colors;
};

// Configuración de gráfico ApexCharts
const getChartOptions = (question: Question) => {
  const chartData = getChartData(question);
  
  if (chartData.type === 'text') {
    return null;
  }

  const isBarChart = question.field_type === 'checkbox' || question.field_type === 'select';
  const isPieChart = question.field_type === 'radio';
  
  // Generar colores para cada opción/respuesta
  const colors = generateColors(chartData.labels.length);
  
  const baseOptions: any = {
    chart: {
      type: isBarChart ? 'bar' : 'pie',
      height: 350,
      fontFamily: 'inherit',
      toolbar: {
        show: false
      }
    },
    colors: colors,
    dataLabels: {
      enabled: true,
      formatter: (val: number, opts: any) => {
        // Mostrar porcentaje con 1 decimal
        return `${val.toFixed(1)}%`;
      }
    },
    legend: {
      position: 'bottom'
    }
  };

  // Configuración específica para gráficos de pie
  if (isPieChart) {
    baseOptions.labels = chartData.labels;
  }

  // Configuración específica para gráficos de barras
  if (isBarChart) {
    baseOptions.xaxis = {
      categories: chartData.labels
    };
    baseOptions.plotOptions = {
      bar: {
        horizontal: false,
        columnWidth: '55%',
        borderRadius: 4,
        distributed: true
      }
    };
    // Para barras, el eje Y debe mostrar porcentajes (0-100)
    baseOptions.yaxis = {
      min: 0,
      max: 100,
      labels: {
        formatter: (val: number) => {
          return `${val.toFixed(0)}%`;
        }
      }
    };
  }
  
  // Para gráficos de pie, el formatter recibe el porcentaje calculado automáticamente
  if (isPieChart) {
    baseOptions.dataLabels.formatter = (val: number) => {
      return `${val.toFixed(1)}%`;
    };
  }
  
  return baseOptions;
};

const getSeries = (question: Question) => {
  const chartData = getChartData(question);
  
  if (chartData.type === 'text') {
    return [];
  }

  // Para pie charts (radio) - usar valores absolutos, ApexCharts calcula porcentajes automáticamente
  if (question.field_type === 'radio') {
    return chartData.data || [];
  }
  
  // Para bar charts (select, checkbox) - usar porcentajes directamente
  if (question.field_type === 'select' || question.field_type === 'checkbox') {
    const percentages = chartData.percentages || [];
    return [{
      name: 'Respuestas (%)',
      data: percentages
    }];
  }

  return chartData.data || [];
};

// Función para verificar si hay datos en el gráfico
const hasChartData = (question: Question): boolean => {
  const questionAnswers = getQuestionAnswers(question.id);
  const chartData = getChartData(question);
  
  console.log(`Pregunta ${question.id} (${question.field_type}):`, {
    respuestas: questionAnswers.length,
    chartData,
    tieneOpciones: !!question.options?.length
  });
  
  if (chartData.type === 'text') {
    return false;
  }

  // Verificar si hay respuestas para esta pregunta
  if (questionAnswers.length === 0) {
    return false;
  }

  // Verificar si hay al menos un valor mayor a 0 en los datos
  if (chartData && chartData.data && Array.isArray(chartData.data) && chartData.data.length > 0) {
    const hasData = chartData.data.some((value: number) => value > 0);
    console.log(`  -> hasData: ${hasData}, data:`, chartData.data);
    return hasData;
  }

  return false;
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

  getSurveyData();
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
      
      <template v-if="!isLoading && survey">
        <!-- Información de la Encuesta -->
        <v-card variant="outlined" rounded="lg" class="mb-4">
          <div class="pa-5">
            <h4 class="text-h5 mb-2">{{ survey.title }}</h4>
            <p class="text-body-1 text-medium-emphasis">{{ survey.description }}</p>
          </div>
        </v-card>

        <!-- Preguntas y Respuestas -->
        <v-card
          v-for="(question, index) in questions"
          :key="question.id"
          variant="outlined"
          rounded="lg"
          class="mb-4"
        >
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-4">
              Pregunta {{ index + 1 }}: {{ question.question }}
            </h5>
            <p class="text-caption text-medium-emphasis mb-1">
              Tipo: {{ question.field_type === 'text' ? 'Input Text' : 
                       question.field_type === 'select' ? 'Select' : 
                       question.field_type === 'radio' ? 'Radio Button' : 'Checkbox' }}
            </p>
            <p class="text-body-2 font-weight-medium mb-4">
              Cantidad de encuestados: {{ getRespondentCountForQuestion(question) }}
            </p>

            <!-- Gráfico para select, radio, checkbox -->
            <div v-if="question.field_type !== 'text'">
              <template v-if="hasChartData(question)">
                <apexchart
                  :key="`chart-${question.id}-${answers.length}`"
                  :options="getChartOptions(question)"
                  :series="getSeries(question)"
                  :type="question.field_type === 'checkbox' || question.field_type === 'select' ? 'bar' : 'pie'"
                  height="350"
                ></apexchart>
              </template>
              <div v-else class="text-center py-8 text-medium-emphasis">
                <p>No hay respuestas aún para esta pregunta</p>
                <p class="text-caption">Respuestas registradas: {{ getQuestionAnswers(question.id).length }}</p>
                <p class="text-caption">Encuestados: {{ getRespondentCountForQuestion(question) }}</p>
                <p class="text-caption">Opciones disponibles: {{ question.options?.length || 0 }}</p>
              </div>
            </div>

            <!-- Lista de respuestas para input text -->
            <div v-else>
              <v-card variant="outlined" class="mt-2">
                <v-card-text>
                  <div v-if="getQuestionAnswers(question.id).length > 0">
                    <div
                      v-for="(answer, idx) in getQuestionAnswers(question.id)"
                      :key="answer.id"
                      class="mb-2 pb-2"
                      :class="{ 'border-bottom': idx < getQuestionAnswers(question.id).length - 1 }"
                    >
                      <p class="text-body-2 mb-0">{{ answer.answer_text }}</p>
                    </div>
                    <p class="text-caption text-medium-emphasis mt-2">
                      Cantidad de encuestados: {{ getRespondentCountForQuestion(question) }}
                      <span class="d-block">Textos de respuesta: {{ getQuestionAnswers(question.id).length }}</span>
                    </p>
                  </div>
                  <div v-else class="text-center py-4 text-medium-emphasis">
                    No hay respuestas aún
                  </div>
                </v-card-text>
              </v-card>
            </div>
          </div>
        </v-card>

        <!-- Botón Volver -->
        <v-col cols="12" class="text-end mt-4">
          <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
            <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
            Volver
          </v-btn>
        </v-col>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}

.border-bottom {
  border-bottom: 1px solid rgba(var(--v-theme-borderLight), var(--v-high-opacity));
}
</style>
