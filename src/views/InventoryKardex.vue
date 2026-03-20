<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useResponsivePagination } from '@/utils/responsivePagination';

// Definir las interfaces
interface KardexItem {
  id: number;
  codigo: string;
  descripcion: string;
  categoria?: string;
  fecha: string;
  tipo_movimiento: 'ENTRADA' | 'SALIDA';
  cantidad: number;
  precio_unitario: number;
  total: number;
  saldo: number;
}

interface Product {
  id: number;
  name: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// theme breadcrumb
const page = ref({ title: 'Kardex' });
const breadcrumbs = ref([
  {
    title: 'Inventario',
    disabled: false,
    href: '#'
  },
  {
    title: 'Kardex',
    disabled: true,
    href: '#'
  }
]);

// Data
const kardex_values = ref<KardexItem[]>([]);
const product_posts = ref<Product[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const loading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

// Formulario de búsqueda
const formData = ref({
  code: '' as string | null,
  product_id: null as number | null
});

// Methods
const formatPrice = (value: number): string => {
  const val = (value / 1).toFixed(2).replace('.', ',');
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const formatCost = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toLocaleString('es-CL', { 
    minimumFractionDigits: 0, 
    maximumFractionDigits: 0 
  });
};

const formatQuantity = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toString();
};

const formatDescription = (value: string | null | undefined): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  return value.toUpperCase();
};

const getPosts = async () => {
  loading.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');
    const payload = {
      code: formData.value.code || '',
      product_id: formData.value.product_id || null,
      description: '',
      page: currentPage.value,
      items_per_page: itemsPerPage.value
    };

    const response = await axios.post('http://127.0.0.1:8000/api/kardex_values/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    console.log(data);
    kardex_values.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener el kardex:', error);
    }
  } finally {
    loading.value = false;
  }
};

const getProductList = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    const response = await axios.get('http://127.0.0.1:8000/api/products/list', {
      headers: { 
        accept: 'application/json', 
        Authorization: `Bearer ${accessToken}` 
      }
    });
    
    product_posts.value = response.data.message;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de productos:', error);
    }
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  formData.value.code = '';
  formData.value.product_id = null;
  searchActive.value = false;
  currentPage.value = 1;
  await getPosts();
  isRefreshing.value = false;
};

// Lifecycle hooks
onMounted(() => {
  getPosts();
  getProductList();
});

watch(currentPage, () => {
  getPosts();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  
  <v-row>
    <v-col cols="12">
      <div v-if="loading" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
        <v-card variant="flat" rounded="lg">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Buscador</h5>
            </div>
            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Producto</v-label>
                  <v-select
                    v-model="formData.product_id"
                    :items="product_posts"
                    item-title="description"
                    item-value="id"
                    color="primary"
                    label="Seleccione un producto"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                  ></v-select>
                </v-col>
                <v-col cols="12" lg="4">
                  <!-- Columna vacía para mantener la estructura de 3 columnas -->
                </v-col>
                <v-col cols="12" class="text-end">
                  <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="getPosts">
                    <SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Buscar
                  </v-btn>
                  <v-btn color="warning" rounded="md" @click="refreshForm" variant="flat">
                    <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Refrescar
                  </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-card>

        <v-card variant="outlined" elevation="1" class="bg-surface mt-8">
          <v-toolbar
            flat
            class="px-2 position-sticky stickyHeader bg-containerBg"
            rounded="md"
            color="inherit"
            density="comfortable"
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
          >
            <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">Código</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Descripción</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Cantidad</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">PMP</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="kardex_value in kardex_values" :key="kardex_value.id">
                <td>{{ kardex_value.code }}</td>
                <td>
                  {{ formatDescription(kardex_value.description) }}
                </td>
                <td>{{ formatQuantity(kardex_value.quantity) }}</td>
                <td>$ {{ formatCost(kardex_value.cost) }}</td>
              </tr>
            </tbody>
          </v-table>
          <!-- Paginación -->
          <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="totalVisible"
            :density="density"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>
