<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir las interfaces
interface Product {
  id: number;
  product_category_id: number;
  visibility_id: number;
  code: string;
  description: string;
  expense_type: string;
  min_stock: number;
  max_stock: number;
  measure: string;
  balance: number;
  added_date: string | null;
  updated_date: string | null;
}

const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Productos' });
const breadcrumbs = ref([
  {
    title: 'Inventario',
    disabled: false,
    href: '#'
  },
  {
    title: 'Productos',
    disabled: true,
    href: '#'
  }
]);

// Data
const products = ref<Product[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const loading = ref(false);
const isSearching = ref(false);
const searchActive = ref(false);
const alertMessage = ref<string>('');

// Formulario de búsqueda
const formData = ref({
  code: '' as string | null,
  description: '' as string | null
});

// Methods
const formatBalance = (value: number): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toString();
};

const formatDescription = (value: string | null | undefined): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  return value.trim().replace(/\r\n/g, '');
};

const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-CL');
};

const getProducts = async () => {
  loading.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');
    const payload = {
      code: formData.value.code || '',
      description: formData.value.description || '',
      page: currentPage.value,
      items_per_page: itemsPerPage.value
    };

    const response = await axios.post('http://127.0.0.1:8000/api/products/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    products.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener los productos:', error);
    }
  } finally {
    loading.value = false;
  }
};

const refreshForm = () => {
  formData.value.code = '';
  formData.value.description = '';
  searchActive.value = false;
  currentPage.value = 1;
  getProducts();
};

const editProduct = (productId: number) => {
  router.push(`/inventory/products/edit/${productId}`);
};

const deleteProduct = async (productId: number) => {
  const product = products.value.find((p: Product) => p.id === productId);
  const productDescription = product ? product.description : 'el producto';
  
  const confirmed = confirm(`¿Está seguro que desea eliminar ${productDescription}?`);
  
  if (confirmed) {
    try {
      const accessToken = localStorage.getItem('accessToken');
      
      await axios.delete(`http://127.0.0.1:8000/api/products/delete/${productId}`, {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${accessToken}`
        }
      });

      // Set success status and reload
      localStorage.setItem('product_deleted_status', '1');
      window.location.reload();
      
    } catch (error: unknown) {
      if (error instanceof Error && error.message === 'Request failed with status code 401') {
        localStorage.removeItem('accessToken');
        window.location.reload();
      } else {
        console.error('Error al eliminar el producto:', error);
        alert('Error al eliminar el producto. Por favor, inténtalo de nuevo.');
      }
    }
  }
};

const addProduct = () => {
  router.push('/inventory/products/create');
};

onMounted(() => {
  // Check for success messages
  const productCreatedStatus = localStorage.getItem('product_created_status');
  if (productCreatedStatus === '1') {
    alertMessage.value = 'Producto creado exitosamente';
    localStorage.removeItem('product_created_status');
  }

  const productUpdatedStatus = localStorage.getItem('product_updated_status');
  if (productUpdatedStatus === '1') {
    alertMessage.value = 'Producto actualizado exitosamente';
    localStorage.removeItem('product_updated_status');
  }

  const productDeletedStatus = localStorage.getItem('product_deleted_status');
  if (productDeletedStatus === '1') {
    alertMessage.value = 'Producto eliminado exitosamente';
    localStorage.removeItem('product_deleted_status');
  }

  getProducts();
});

watch(currentPage, () => {
  getProducts();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-row>
    <v-alert v-if="alertMessage" type="success" class="mb-4">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="loading" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="loading == false" variant="outlined" elevation="1" class="bg-surface">
        <v-card-text>
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Código</v-label>
              <v-text-field
                v-model="formData.code"
                color="primary"
                label="Ingrese código de producto"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Descripción</v-label>
              <v-text-field
                v-model="formData.description"
                color="primary"
                label="Ingrese descripción del producto"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" lg="4">
              <!-- Columna vacía para mantener la estructura de 3 columnas -->
            </v-col>
            <v-col cols="12" class="text-end">
              <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="getProducts">
                <SvgSprite name="custom-search-normal-1" style="width: 16px; height: 16px; margin-right: 8px;" />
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
    </v-col>
    
    <v-col cols="12">
      <v-card v-if="loading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          <template v-slot:append>
            <v-btn @click="addProduct" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Código</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cuenta Contable</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Descripción</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Medida</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Stock Mín</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Stock Máx</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Balance</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Visibilidad</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="product in products" :key="product.id">
              <td>{{ product.code }}</td>
              <td>{{ product.expense_type }}</td>
              <td>{{ formatDescription(product.description) }}</td>
              <td>{{ product.measure.toUpperCase() }}</td>
              <td>{{ product.min_stock }}</td>
              <td>{{ product.max_stock }}</td>
              <td>{{ product.balance }}</td>
              <td>
                <v-chip color="error" variant="flat" rounded="md" label v-if="product.visibility_id === 0" size="small" style="font-size: 8px !important;">
                  No Visible
                </v-chip>
                <v-chip color="success" variant="flat" rounded="md" label v-else size="small" style="font-size: 8px !important;">
                  Visible
                </v-chip>
              </td>
              <td>
                <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Editar producto" @click="editProduct(product.id)">
                  <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Eliminar producto" @click="deleteProduct(product.id)">
                  <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
                </v-btn>
              </td>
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
    </v-col>
  </v-row>
</template>

<style scoped>
.stickyHeader {
  position: sticky !important;
  top: 0;
  z-index: 10;
}
</style>
