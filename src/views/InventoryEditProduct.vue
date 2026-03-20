<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();
const route = useRoute();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Producto' });
const breadcrumbs = ref([
  {
    title: 'Inventario',
    disabled: false,
    href: '#'
  },
  {
    title: 'Productos',
    disabled: false,
    href: '/inventory/products'
  },
  {
    title: 'Editar Producto',
    disabled: true,
    href: '#'
  }
]);

// Form data
const formData = ref({
  product_category_id: null as number | null,
  visibility_id: 1,
  code: '',
  description: '',
  min_stock: 1,
  max_stock: 1,
  measure: '',
  balance: 0
});

const isLoading = ref(false);
const isLoadingProduct = ref(true);
const alertMessage = ref('');
const productId = ref<number | null>(null);

// Options for selects
const visibilityOptions = ref([
  { value: 1, title: 'Visible' },
  { value: 0, title: 'No Visible' }
]);

const measureOptions = ref([
  { value: '', text: '- Seleccionar -' },
  { value: 'UNIDAD', text: 'UNIDAD' },
  { value: 'KG', text: 'KG' },
  { value: 'LT', text: 'LT' },
  { value: 'MT', text: 'MT' },
  { value: 'CM', text: 'CM' },
  { value: 'MM', text: 'MM' },
  { value: 'CAJA', text: 'CAJA' },
  { value: 'PACK', text: 'PACK' }
]);

const productCategories = ref<Array<{ id: number | null; product_category: string }>>([]);

// Función para cargar categorías de productos
const getProductCategories = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get('http://127.0.0.1:8000/api/product_categories/list', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    productCategories.value = [
      { id: null, product_category: '- Seleccionar -' },
      ...(response.data.message || [])
    ];
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener categorías de productos:', error);
    }
  }
};

// Función para cargar los datos del producto
const getProduct = async () => {
  if (!productId.value) return;
  
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get(`http://127.0.0.1:8000/api/products/edit/${productId.value}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const product = response.data.message;
    formData.value = {
      product_category_id: product.product_category_id,
      visibility_id: product.visibility_id,
      code: product.code,
      description: product.description,
      min_stock: product.min_stock,
      max_stock: product.max_stock,
      measure: product.measure,
      balance: product.balance
    };
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener el producto:', error);
      alertMessage.value = 'Error al cargar el producto.';
    }
  } finally {
    isLoadingProduct.value = false;
  }
};

// Cargar datos al montar el componente
onMounted(async () => {
  productId.value = Number(route.params.id);
  if (!productId.value) {
    router.push('/inventory/products');
    return;
  }
  
  await Promise.all([
    getProductCategories(),
    getProduct()
  ]);
});

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';

  // Validaciones específicas
  if (!formData.value.code) {
    alertMessage.value = 'El campo Código es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.description) {
    alertMessage.value = 'El campo Descripción es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.product_category_id || formData.value.product_category_id === null) {
    alertMessage.value = 'El campo Categoría de Producto es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.measure || formData.value.measure === '') {
    alertMessage.value = 'El campo Medida es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (formData.value.min_stock < 1) {
    alertMessage.value = 'El Stock Mínimo debe ser mayor o igual a 1.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (formData.value.max_stock < 1) {
    alertMessage.value = 'El Stock Máximo debe ser mayor o igual a 1.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (formData.value.max_stock < formData.value.min_stock) {
    alertMessage.value = 'El Stock Máximo debe ser mayor o igual al Stock Mínimo.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const payload = {
      product_category_id: formData.value.product_category_id,
      visibility_id: formData.value.visibility_id,
      code: formData.value.code,
      description: formData.value.description,
      min_stock: formData.value.min_stock,
      max_stock: formData.value.max_stock,
      measure: formData.value.measure,
      balance: formData.value.balance
    };

    await axios.put(`http://127.0.0.1:8000/api/products/update/${productId.value}`, payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    localStorage.setItem('product_updated_status', '1');
    router.push('/inventory/products');
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al actualizar el producto:', error);
      alertMessage.value = 'Error al actualizar el producto. Por favor, inténtalo de nuevo.';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/inventory/products');
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-row>
    <v-col cols="12">
      <v-alert v-if="alertMessage && !isLoadingProduct && !isLoading" type="error" class="mb-4">
        {{ alertMessage }}
      </v-alert>
      
      <!-- Loading state -->
      <div v-if="isLoadingProduct || isLoading" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      
      <!-- Main content - only show when not loading -->
      <v-card v-if="!isLoadingProduct && !isLoading" variant="outlined" elevation="1" class="bg-surface">
        <v-toolbar
          flat
          class="px-2 bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">Editar Producto</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>

        <!-- Form content -->
        <v-card-text>
          <v-row>
            <!-- Código -->
            <v-col cols="12" lg="6">
              <v-label class="mb-2">Código *</v-label>
              <v-text-field
                v-model="formData.code"
                color="primary"
                label="Ingrese código del producto"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>

            <!-- Categoría de Producto -->
            <v-col cols="12" lg="6">
              <v-label class="mb-2">Categoría de Producto *</v-label>
              <v-select
                v-model="formData.product_category_id"
                :items="productCategories"
                item-title="product_category"
                item-value="id"
                color="primary"
                label="Seleccione categoría de producto"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <!-- Descripción -->
            <v-col cols="12" lg="12">
              <v-label class="mb-2">Descripción *</v-label>
              <v-text-field
                v-model="formData.description"
                color="primary"
                label="Ingrese descripción del producto"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>

            <!-- Medida -->
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Medida *</v-label>
              <v-select
                v-model="formData.measure"
                :items="measureOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione una medida"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <!-- Stock Mínimo -->
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Stock Mínimo *</v-label>
              <v-text-field
                v-model.number="formData.min_stock"
                color="primary"
                label="Stock mínimo"
                density="comfortable"
                variant="outlined"
                type="number"
                min="1"
                hide-details
              ></v-text-field>
            </v-col>

            <!-- Stock Máximo -->
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Stock Máximo *</v-label>
              <v-text-field
                v-model.number="formData.max_stock"
                color="primary"
                label="Stock máximo"
                density="comfortable"
                variant="outlined"
                type="number"
                min="1"
                hide-details
              ></v-text-field>
            </v-col>

            <!-- Visibilidad -->
            <v-col cols="12" lg="6">
              <v-label class="mb-2">Visibilidad *</v-label>
              <v-select
                v-model="formData.visibility_id"
                :items="visibilityOptions"
                item-title="title"
                item-value="value"
                color="primary"
                label="Seleccione visibilidad"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <!-- Balance -->
            <v-col cols="12" lg="6">
              <v-label class="mb-2">Balance</v-label>
              <v-text-field
                v-model.number="formData.balance"
                color="primary"
                label="Balance inicial"
                density="comfortable"
                variant="outlined"
                type="number"
                min="0"
                step="0.01"
                hide-details
              ></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>
        
        <v-col cols="12" class="text-end">
          <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
            <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
            Actualizar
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
