<template>
  <div class="full-width-container">
    <!-- Vista para rol 7 y 8 - Logo y fecha -->
    <template v-if="rolId === 7 || rolId === 8">
      <!-- Fecha actual -->
      <v-row class="ma-0 mb-3">
        <v-col cols="12" class="pa-2">
          <p class="text-body-4 text-left text-grey-darken-1 mb-0">
            {{ currentDate }}
          </p>
        </v-col>
      </v-row>
      
      <!-- Logo centrado y grande -->
      <v-row class="ma-0" style="min-height: 70vh;">
        <v-col cols="12" class="d-flex align-center justify-center">
          <div class="text-center">
            <img :src="logoImage" alt="JIS Parking" style="max-width: 500px; width: 100%; height: auto;" />
          </div>
        </v-col>
      </v-row>
    </template>

    <!-- Vista normal para otros roles -->
    <template v-else>
      <!-- Fecha actual -->
      <v-row class="ma-0 mb-3">
        <v-col cols="12" class="pa-2">
          <p class="text-body-4 text-left text-grey-darken-1 mb-0">
            {{ currentDate }}
          </p>
        </v-col>
      </v-row>

    <!-- KPIs Empresariales -->
    <v-row v-if="rolId !== 7 && rolId !== 8" class="ma-0 justify-center" align="stretch" style="flex-wrap: wrap;">
      <v-col
        cols="12"
        sm="6"
        md="auto"
        v-for="card in cards"
        :key="card.title"
        class="d-flex pa-2"
        style="min-width: 220px; max-width: 280px; flex: 1;"
      >
        <v-card
          class="pa-4 text-center card-colored d-flex flex-column flex-grow-1"
          :class="card.cssClass"
          elevation="8"
          style="border-radius: 12px; color: white; width: 100%;"
        >
          <v-card-title class="main-title-text">{{ card.title }}</v-card-title>
          <v-card-text class="main-value-text" style="flex-grow: 1;">
            <div v-if="card.loading">Cargando...</div>
            <div v-else>
              {{ card.value }}
              <div
                v-if="card.smallValue !== undefined && card.smallValue !== ''"
                class="secondary-value-text"
              >
                {{ card.smallLabel ? card.smallLabel + ': ' : '' }}{{ card.smallValue }}
              </div>
              <div
                v-if="card.customMsg"
                class="secondary-value-text"
              >
                {{ card.customMsg }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Separador -->
    <v-divider v-if="rolId !== 7 && rolId !== 8" class="mx-0 my-6"></v-divider>

    <!-- Título de Índices Económicos -->
    <v-row v-if="rolId !== 7 && rolId !== 8" class="ma-0 mb-3">
      <v-col cols="12" class="pa-2">
        <h2 class="text-h4 font-weight-bold text-left text-grey-darken-1 mb-0">
          Índicadores Económicos
        </h2>
      </v-col>
    </v-row>

    <!-- Indicadores Económicos JIS -->
    <v-row v-if="rolId !== 7 && rolId !== 8" class="ma-0" align="stretch" style="flex-wrap: wrap;">
      <v-col
        cols="12"
        sm="6"
        md="3"
        v-for="indicator in economicIndicators"
        :key="indicator.name"
        class="d-flex pa-2"
        style="min-width: 220px; max-width: 100%;"
      >
        <v-card
          class="pa-4 text-center card-colored d-flex flex-column flex-grow-1"
          :class="indicator.cssClass"
          elevation="8"
          style="border-radius: 12px; color: white; width: 100%;"
        >
          <v-card-title class="main-title-text">{{ indicator.name }}</v-card-title>
          <v-card-text class="main-value-text" style="flex-grow: 1;">
            <div v-if="indicator.loading">Cargando...</div>
            <div v-else>
              {{ indicator.value }}
              <div class="text-caption text-center mt-1" style="opacity: 0.8;">
                {{ indicator.unit }}
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Separador -->
    <v-divider v-if="rolId !== 7 && rolId !== 8" class="mx-0 my-6"></v-divider>

    <!-- Slider de Recursos -->
    <v-row v-if="rolId !== 7 && rolId !== 8" class="ma-0 mb-6">
      <v-col cols="12" class="pa-0">
        <div class="resources-slider" v-if="!resourcesLoading && !resourcesError && resources.length > 0">
          <v-card class="slider-card" elevation="4">
            <div class="slider-container" @mouseenter="stopSlideInterval" @mouseleave="startSlideInterval">
              <v-img
                :src="resources[currentSlide]?.path_imagen"
                :alt="resources[currentSlide]?.titulo"
                height="600"
                cover
                class="slider-image"
                @load="imageLoading = false"
                @error="imageLoading = false"
              >
                <!-- Loading overlay -->
                <div v-if="imageLoading" class="loading-overlay">
                  <v-progress-circular
                    color="white"
                    indeterminate
                    size="64"
                  ></v-progress-circular>
                </div>
                
                <div v-else class="slider-overlay">
                  <div class="slider-content">
                    <p class="slider-description">{{ resources[currentSlide]?.descripcion }}</p>
                  </div>
                </div>
              </v-img>
            </div>
          </v-card>
        </div>
        
        <!-- Estados de carga y error -->
        <div v-else-if="resourcesLoading" class="text-center py-8">
          <img src="/assets/loader/loader.gif" alt="Cargando..." />
        </div>
        
        <div v-else-if="resourcesError" class="text-center py-8">
          <v-icon size="64" color="error">mdi-alert-circle</v-icon>
          <p class="mt-4 text-h6 text-error">Error al cargar los recursos</p>
        </div>
      </v-col>
    </v-row>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';
import logoImage from '@/assets/images/logo.png';

const rolId = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

interface Card {
  title: string;
  url: string;
  key: string;
  cssClass: string;
  value: string;
  loading: boolean;
  smallKey: string | null;
  smallLabel: string;
  smallValue: string;
  customMsg: string;
  isDivision: boolean;
}

interface SiiIndicator {
  title: string;
  value: string;
  loading: boolean;
  error: boolean;
  lastUpdate: string;
  cssClass: string;
}

interface EconomicIndicator {
  codigo: string;
  nombre: string;
  unidad_medida: string;
  fecha: string;
  valor: string;
}

interface EconomicIndicatorsResponse {
  uf: EconomicIndicator;
  dolar: EconomicIndicator;
  euro: EconomicIndicator;
  ipc: EconomicIndicator;
  utm: EconomicIndicator;
  imacec: EconomicIndicator;
  tpm: EconomicIndicator;
  tasa_desempleo: EconomicIndicator;
  version: string;
  autor: string;
}

interface ResourceItem {
  id: number;
  fecha: string;
  titulo: string;
  titulo_display: string;
  descripcion: string;
  categoria: string;
  autor: string;
  licencia: string;
  fuente: string;
  url_fuente: string;
  path_imagen: string;
  nombre_archivo_original: string;
}

const endpoints = [
  { title: 'Ventas Acumuladas', url: 'http://127.0.0.1:8000/api/kpis/sales', key: 'total_ventas', cssClass: 'card-purple', smallKey: '', smallLabel: '', customMsg: 'Mes en curso' },
  { title: 'Presupuesto Acumulado', url: 'http://127.0.0.1:8000/api/kpis/budgets', key: 'total_presupuesto', cssClass: 'card-cyan', smallKey: '', smallLabel: '', customMsg: 'Meta acumulada del mes' },
  { title: 'Cumplimiento', url: '', key: '', cssClass: 'card-yellow', isDivision: true },
  { title: 'Abonados por Pagar', url: 'http://127.0.0.1:8000/api/kpis/dtes', key: 'monto', cssClass: 'card-green', smallKey: 'cantidad', smallLabel: 'DTEs Pendiente' },
  { title: 'Diferencia en Depósitos', url: 'http://127.0.0.1:8000/api/kpis/deposits', key: 'monto', cssClass: 'card-orange', smallKey: 'latencia_promedio', smallLabel: 'Dí­as en promedio', customMsg: '' }
];

const cards = ref<Card[]>(
  endpoints.map(e => ({
    title: e.title,
    url: e.url,
    key: e.key,
    cssClass: e.cssClass,
    value: e.isDivision ? 'Cargando' : '',
    loading: e.isDivision ? false : true,
    smallKey: e.smallKey ?? null,
    smallLabel: e.smallLabel ?? '',
    smallValue: '',
    customMsg: e.customMsg ?? '',
    isDivision: e.isDivision ?? false
  }))
);

const siiIndicators = ref<SiiIndicator[]>([
  {
    title: 'Dólar Observado',
    value: '',
    loading: true,
    error: false,
    lastUpdate: '',
    cssClass: 'card-sii-blue'
  },
  {
    title: 'U.F.',
    value: '',
    loading: true,
    error: false,
    lastUpdate: '',
    cssClass: 'card-sii-green'
  },
  {
    title: 'U.T.M. Agosto',
    value: '',
    loading: true,
    error: false,
    lastUpdate: '',
    cssClass: 'card-sii-orange'
  }
]);

// Indicadores económicos JIS
const economicIndicators = ref([
  { name: 'UF', value: '', loading: true, cssClass: 'card-economic-blue', unit: 'Pesos' },
  { name: 'Dólar', value: '', loading: true, cssClass: 'card-economic-green', unit: 'Pesos' },
  { name: 'Euro', value: '', loading: true, cssClass: 'card-economic-orange', unit: 'Pesos' },
  { name: 'IPC', value: '', loading: true, cssClass: 'card-economic-purple', unit: 'Porcentaje' },
  { name: 'UTM', value: '', loading: true, cssClass: 'card-economic-red', unit: 'Pesos' },
  { name: 'Imacec', value: '', loading: true, cssClass: 'card-economic-teal', unit: 'Porcentaje' },
  { name: 'TPM', value: '', loading: true, cssClass: 'card-economic-pink', unit: 'Porcentaje' },
  { name: 'Tasa Desempleo', value: '', loading: true, cssClass: 'card-economic-indigo', unit: 'Porcentaje' }
]);

// Variable para controlar la pausa de la marquesina
const isMarqueeHovered = ref(false);

// Variable para la fecha actual
const currentDate = ref('');

// Variables para el slider de recursos
const resources = ref<ResourceItem[]>([]);
const resourcesLoading = ref(true);
const resourcesError = ref(false);
const currentSlide = ref(0);
const slideInterval = ref<number | null>(null);
const imageLoading = ref(false);
const preloadedImages = ref<Set<string>>(new Set());

// Función para parsear XML RSS
const parseRSSXML = (xmlString: string) => {
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
    const items = xmlDoc.getElementsByTagName('item');
    const indicators: { [key: string]: { value: string; date: string } } = {};

    for (let i = 0; i < items.length; i++) {
      const title = items[i].getElementsByTagName('title')[0]?.textContent || '';
      const description = items[i].getElementsByTagName('description')[0]?.textContent || '';
      const pubDate = items[i].getElementsByTagName('pubDate')[0]?.textContent || '';

      // Extraer el valor de la descripción (formato: CLP - $ 952.37)
      let value = '';
      
      // El formato es siempre "CLP - $ [valor]" según el XML
      const valueMatch = description.match(/CLP - \$ ([\d,.]+)/);
      if (valueMatch) {
        let numericValue = valueMatch[1];
        
        // Limpiar el valor y convertirlo a número
        const cleanValue = numericValue.replace(/[,.]/g, '');
        const number = parseFloat(cleanValue);
        
        // Determinar si tiene decimales basándose en el formato original
        let hasDecimals = false;
        let decimalPlaces = 0;
        
        if (numericValue.includes('.')) {
          const parts = numericValue.split('.');
          const lastPart = parts[parts.length - 1];
          // Si la última parte despuí©s del punto tiene 1-2 dí­gitos, es decimal
          if (lastPart.length <= 2 && !lastPart.includes(',')) {
            hasDecimals = true;
            decimalPlaces = lastPart.length;
          }
        }
        
        // Formatear según el estándar chileno
        if (hasDecimals) {
          // Calcular el valor real considerando los decimales
          const realValue = number / Math.pow(10, decimalPlaces);
          value = `$ ${realValue.toLocaleString('es-CL', { 
            minimumFractionDigits: decimalPlaces, 
            maximumFractionDigits: decimalPlaces 
          })}`;
        } else {
          // Es un número entero (miles)
          value = `$ ${number.toLocaleString('es-CL')}`;
        }
      } else {
        value = 'N/D';
      }

      // Formatear fecha
      let date = '';
      if (pubDate) {
        try {
          date = new Date(pubDate).toLocaleDateString('es-CL');
        } catch {
          date = 'Fecha no disponible';
        }
      }

      // Categorizar por tí­tulo usando el formato exacto del XML
      const titleUpper = title.toUpperCase().trim();
      if (titleUpper === 'DOLAR OBSERVADO') {
        indicators['dolar'] = { value, date };
      } else if (titleUpper === 'U.F.') {
        indicators['uf'] = { value, date };
      } else if (titleUpper.includes('U.T.M.')) {
        indicators['utm'] = { value, date };
      } else if (titleUpper.includes('EURO')) {
        indicators['euro'] = { value, date };
      }
    }

    return indicators;
  } catch (error) {
    console.error('Error al parsear XML RSS:', error);
    return {};
  }
};

// Función para precargar una imagen
const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (preloadedImages.value.has(src)) {
      resolve();
      return;
    }
    
    const img = new Image();
    img.onload = () => {
      preloadedImages.value.add(src);
      resolve();
    };
    img.onerror = () => {
      reject(new Error(`Failed to load image: ${src}`));
    };
    img.src = src;
  });
};

// Función para precargar la siguiente imagen
const preloadNextImage = () => {
  if (resources.value.length > 1) {
    const nextIndex = (currentSlide.value + 1) % resources.value.length;
    const nextImageSrc = resources.value[nextIndex]?.path_imagen;
    
    if (nextImageSrc && !preloadedImages.value.has(nextImageSrc)) {
      preloadImage(nextImageSrc).catch(error => {
        console.warn('Error precargando imagen:', error);
      });
    }
  }
};

// Función para cargar recursos del slider
const getResources = async (externalToken: string, rut: string, password: string) => {
  try {
    const response = await axios.post('http://127.0.0.1:8000/api/slider/get_resources', {
      external_token: externalToken,
      rut: rut,
      password: password
    });
    
    // La respuesta viene en response.data.message
    resources.value = response.data.message || [];
    resourcesError.value = false;
    
    // Iniciar el slider automático solo si hay recursos
    if (resources.value.length > 0) {
      // Precargar las primeras 3 imágenes para un mejor rendimiento
      const imagesToPreload = resources.value.slice(0, 3);
      imagesToPreload.forEach((resource: ResourceItem, index: number) => {
        if (resource.path_imagen) {
          setTimeout(() => {
            preloadImage(resource.path_imagen).catch(error => {
              console.warn(`Error precargando imagen ${index + 1}:`, error);
            });
          }, index * 500); // Espaciar las precargas 500ms
        }
      });
      
      startSlideInterval();
    }
    
    console.log('Recursos cargados exitosamente:', resources.value.length, 'elementos');
  } catch (error) {
    console.error('Error al cargar recursos:', error);
    resourcesError.value = true;
    resources.value = [];
  } finally {
    resourcesLoading.value = false;
  }
};

// Función para iniciar el intervalo del slider
const startSlideInterval = () => {
  if (slideInterval.value) {
    clearInterval(slideInterval.value);
  }
  
  slideInterval.value = setInterval(() => {
    if (resources.value.length > 0) {
      imageLoading.value = true;
      // Pequeí±o delay para mostrar el loading antes de cambiar
      setTimeout(() => {
        currentSlide.value = (currentSlide.value + 1) % resources.value.length;
        // Precargar la siguiente imagen despuí©s del cambio
        setTimeout(() => {
          preloadNextImage();
        }, 1000);
      }, 100);
    }
  }, 40000); // 40 segundos
};

// Función para detener el intervalo del slider
const stopSlideInterval = () => {
  if (slideInterval.value) {
    clearInterval(slideInterval.value);
    slideInterval.value = null;
  }
};

const loadSiiIndicators = async () => {
  try {
    // Intentar cargar el RSS del SII usando diferentes mí©todos
    let xmlData = '';
    
    try {
      // Mí©todo 1: Usar proxy CORS
      const proxyUrl = 'https://api.allorigins.win/get?url=';
      const targetUrl = encodeURIComponent('https://zeus.sii.cl/admin/rss/sii_ind_rss.xml');
      const response = await axios.get(`${proxyUrl}${targetUrl}`);
      xmlData = response.data.contents;
    } catch (proxyError) {
      console.warn('Error con proxy CORS:', proxyError);
      throw new Error('No se pudo cargar el RSS del SII');
    }
    
    if (!xmlData) {
      throw new Error('No se recibieron datos del RSS');
    }
    
    const indicators = parseRSSXML(xmlData);

    // Actualizar los indicadores con los datos obtenidos
    const indicatorKeys = ['dolar', 'uf', 'utm'];
    
    indicatorKeys.forEach((key, index) => {
      if (indicators[key]) {
        siiIndicators.value[index].value = indicators[key].value;
        siiIndicators.value[index].lastUpdate = indicators[key].date;
        siiIndicators.value[index].error = false;
      } else {
        siiIndicators.value[index].value = 'No disponible';
        siiIndicators.value[index].error = false;
      }
      siiIndicators.value[index].loading = false;
    });

    console.log('Indicadores SII cargados exitosamente:', indicators);

  } catch (error) {
    console.error('Error al cargar indicadores del SII:', error);
    
    // Marcar todos los indicadores como error sin valores de demostración
    siiIndicators.value.forEach((indicator: SiiIndicator) => {
      indicator.loading = false;
      indicator.error = true;
      indicator.value = 'No disponible';
      indicator.lastUpdate = '';
    });
  }
};

// Función para cargar indicadores económicos
const loadEconomicIndicators = async () => {
  try {
    const external_token = localStorage.getItem('externalToken');
    const rut = localStorage.getItem('userRut');
    const password = localStorage.getItem('password');
    
    if (!external_token || !rut || !password) {
      economicIndicators.value.forEach(indicator => {
        indicator.value = 'No disponible';
        indicator.loading = false;
      });
      return;
    }

    const response = await axios.post('http://127.0.0.1:8000/api/summary-indicators/summary', {
      external_token,
      rut,
      password
    });

    const data = JSON.parse(response.data.message);
    
    // Mapear los datos a nuestros indicadores
    const mapping = [
      { key: 'uf', index: 0, format: (val: string) => `$${parseFloat(val).toLocaleString('es-CL', { minimumFractionDigits: 2 })}` },
      { key: 'dolar', index: 1, format: (val: string) => `$${parseFloat(val).toLocaleString('es-CL', { minimumFractionDigits: 2 })}` },
      { key: 'euro', index: 2, format: (val: string) => `$${parseFloat(val).toLocaleString('es-CL', { minimumFractionDigits: 2 })}` },
      { key: 'ipc', index: 3, format: (val: string) => {
        const floatVal = parseFloat(val);
        return floatVal === 0 ? '0.0%' : `${floatVal}%`;
      }},
      { key: 'utm', index: 4, format: (val: string) => `$${parseFloat(val).toLocaleString('es-CL')}` },
      { key: 'imacec', index: 5, format: (val: string) => `${val}%` },
      { key: 'tpm', index: 6, format: (val: string) => `${val}%` },
      { key: 'tasa_desempleo', index: 7, format: (val: string) => `${val}%` }
    ];

    mapping.forEach(({ key, index, format }) => {
      if (data[key]) {
        economicIndicators.value[index].value = format(data[key].valor);
        economicIndicators.value[index].loading = false;
      }
    });

  } catch (error) {
    console.error('Error al cargar indicadores económicos:', error);
    economicIndicators.value.forEach(indicator => {
      indicator.value = 'Error';
      indicator.loading = false;
    });
  }
};

// Función para formatear la fecha en español
const formatDateInSpanish = () => {
  const now = new Date();
  const day = now.getDate();
  const months = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  
  return `${day} de ${month} del ${year}`;
};

onMounted(async () => {
  // Inicializar la fecha actual
  currentDate.value = formatDateInSpanish();
  
  const external_token = localStorage.getItem('externalToken');
  const rut = localStorage.getItem('userRut');
  const password = localStorage.getItem('password');

  if (!external_token || !rut || !password) {
    cards.value.forEach((c: Card) => {
      if (!c.isDivision) {
        c.value = 'Token inválido';
        c.loading = false;
      }
    });
    return;
  }

  let salesRaw = 0;
  let budgetsRaw = 0;

  for (let i = 0; i < cards.value.length; i++) {
    if (cards.value[i].isDivision || !cards.value[i].url) continue;

    try {
      const res = await axios.post(cards.value[i].url, { 
        external_token,
        rut,
        password 
      });
      // Los endpoints retornan { message: '{"total_ventas":...}' } o similar
      let data = res.data.message;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          data = {};
        }
      }

      let val = data[cards.value[i].key] ?? 'N/A';
      let smallVal = cards.value[i].smallKey ? data[cards.value[i].smallKey] ?? '' : '';

      // Guardar valores crudos para el cálculo de cumplimiento
      if (i === 0 && typeof val === 'number') salesRaw = val;
      if (i === 1 && typeof val === 'number') budgetsRaw = val;

      if (typeof val === 'number') val = `$${val.toLocaleString('es-CL')}`;
      if (
        cards.value[i].title === 'Diferencia en Depósitos' &&
        cards.value[i].smallKey === 'latencia_promedio' &&
        typeof smallVal === 'number'
      ) {
        smallVal = smallVal.toFixed(2);
      } else if (typeof smallVal === 'number') {
        smallVal = smallVal.toLocaleString('es-CL');
      }

      cards.value[i].value = val;
      cards.value[i].smallValue = smallVal;
    } catch (error: unknown) {
      console.error('Error en petición:', error);
      cards.value[i].value = 'Error';
      cards.value[i].smallValue = '';
    } finally {
      cards.value[i].loading = false;
    }
  }

  // Cumplimiento (Ventas / Presupuesto - 100)
  const divisionIndex = cards.value.findIndex((c: Card) => c.isDivision);
  if (divisionIndex !== -1) {
    let divisionValue = 'N/A';
    if (salesRaw && budgetsRaw) {
      const result = ((salesRaw * 100) / budgetsRaw) - 100;
      divisionValue = result.toFixed(2);
    }
    cards.value[divisionIndex].value = divisionValue + '%';
  }

  // Cargar indicadores del SII
  await loadSiiIndicators();

  // Cargar indicadores económicos JIS
  await loadEconomicIndicators();

  // Cargar recursos para el slider
  await getResources(external_token, rut, password);
});

// Limpiar intervalo cuando el componente se desmonte
onUnmounted(() => {
  stopSlideInterval();
});
</script>

<style scoped>
/* Contenedor principal de ancho completo */
.full-width-container {
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 0;
}

/* Remover márgenes de contenedores Vuetify */
.full-width-container .v-row {
  margin: 0 !important;
}

.full-width-container .v-col {
  padding-left: 8px !important;
  padding-right: 8px !important;
}

/* Estilos para KPIs empresariales */
.card-purple { background-color: #005dc2; }
.card-cyan { background-color: #218c3a; }
.card-green { background-color: #4b0b9f; }
.card-orange { background-color: #be2d3c; }
.card-yellow { background-color: #e7af02; }

/* Estilos para indicadores económicos JIS */
.card-economic-blue { background-color: #0061ca; }
.card-economic-green { background-color: #21903a; }
.card-economic-orange { background-color: #e3aa01; }
.card-economic-purple { background-color: #d92f78; }
.card-economic-red { background-color: #c12e3a; }
.card-economic-teal { background-color: #545b63; }
.card-economic-pink { background-color: #262b2f; }
.card-economic-indigo { background-color: #500cb0; }

/* Estilos para la marquesina simple */
.marquee-container-simple {
  width: 100%;
  max-width: 100%;
  overflow: hidden;
  padding: 8px 0;
  position: relative;
  margin: 0;
}

.marquee-container-simple::before,
.marquee-container-simple::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 30px;
  z-index: 2;
  pointer-events: none;
}

.marquee-container-simple::before {
  left: 0;
  background: linear-gradient(to right, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0));
}

.marquee-container-simple::after {
  right: 0;
  background: linear-gradient(to left, rgba(255, 255, 255, 1), rgba(255, 255, 255, 0));
}

.marquee-content-simple {
  display: flex;
  white-space: nowrap;
  color: #333;
  font-size: 0.85rem;
  line-height: 1.4;
}

.marquee-animation {
  animation: scroll-left-pause 25s linear infinite;
}

.marquee-item-simple {
  display: inline-flex;
  align-items: center;
  margin-right: 60px;
  flex-shrink: 0;
}

.marquee-item-simple strong {
  font-weight: 600;
  color: #222;
}

.text-muted {
  color: #666 !important;
  font-size: 0.75rem;
}

@keyframes scroll-left-pause {
  0% {
    transform: translateX(100%);
  }
  85% {
    transform: translateX(-100%);
  }
  90% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(-100%);
  }
}

/* Responsive */
/* Responsive */
@media (max-width: 960px) {
  .v-col { min-width: 220px !important; max-width: 100%; }
  
  .marquee-content-simple {
    font-size: 0.8rem;
  }
  
  .marquee-item-simple {
    margin-right: 50px;
  }
  
  .marquee-animation {
    animation-duration: 20s;
  }
}

@media (max-width: 600px) {
  .marquee-content-simple {
    font-size: 0.75rem;
  }
  
  .marquee-item-simple {
    margin-right: 40px;
  }
  
  .marquee-animation {
    animation-duration: 18s;
  }
}

/* Estilos para el slider de recursos */
.resources-slider {
  margin: 0;
  width: 100%;
  max-width: 100%;
}

.slider-card {
  border-radius: 0;
  overflow: hidden;
  width: 100%;
}

.slider-container {
  position: relative;
}

.slider-image {
  transition: opacity 0.5s ease-in-out;
}

.slider-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
  color: white;
  padding: 30px 20px 20px;
}

.slider-content {
  max-width: 100%;
}

.slider-description {
  font-size: 1rem;
  margin-bottom: 15px;
  line-height: 1.4;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.main-title-text { font-size: 0.6rem !important; font-weight: bold; }
.main-value-text { font-size: 0.9rem !important; font-weight: bold; }
.secondary-value-text { opacity: 0.7; margin-top: 4px; font-size: 0.5rem !important; }
</style>
