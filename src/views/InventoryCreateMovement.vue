<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Movimiento' });
const breadcrumbs = ref([
  {
    title: 'Inventario',
    disabled: false,
    href: '#'
  },
  {
    title: 'Movimientos',
    disabled: false,
    href: '/inventory/movements'
  },
  {
    title: 'Crear Movimiento',
    disabled: true,
    href: '#'
  }
]);

// Interfaces
interface BranchOffice {
  id: number;
  branch_office: string;
  address: string;
  status_id: number;
  visibility_id: number;
}

interface Product {
  id: number;
  code: string;
  description: string;
  balance: number;
  cost?: number; // Hacemos cost opcional por si no está disponible
}

interface MovementProduct {
  id: number;
  product_id: number | null;
  quantity: number;
  cost: number;
}

interface MovementPayload {
  branch_office_id: number | null;
  type_id: number | null;
  products: Array<{ product_id: number | null; quantity: number; cost: number }>;
  alert_id?: number;
}

// Form data
const formData = ref({
  branch_office_id: null as number | null,
  type_id: null as number | null,
  alert_id: 2 as number // Para el campo de aviso (1=Sí, 2=No)
});

// Products list for the movement
const movementProducts = ref<Array<MovementProduct>>([]);

let productCounter = 0;

const isLoading = ref(false);
const isLoadingData = ref(true);
const alertMessage = ref('');
const isBranchOfficeDisabled = ref(false);
const showAlertField = ref(false);

// Options for selects
const typeOptions = ref([
  { value: null, text: '- Seleccionar -' },
  { value: 1, text: 'Entrada' },
  { value: 2, text: 'Salida' },
  { value: 3, text: 'Ajuste de Entrada' },
  { value: 4, text: 'Ajuste de Salida' }
]);

const alertOptions = ref([
  { value: 1, text: 'Sí' },
  { value: 2, text: 'No' }
]);

const branchOffices = ref<BranchOffice[]>([]);
const branchOfficeOptions = ref([
  { value: null, text: '- Seleccionar -' }
]);

const products = ref<Product[]>([]);
const productOptions = ref([
  { value: null, text: '- Seleccionar -' }
]);

// Función para cargar sucursales
const getBranchOffices = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    branchOffices.value = data || [];
    
    branchOfficeOptions.value = [
      { value: null, text: '- Seleccionar -' },
      ...data.map((office: BranchOffice) => ({
        value: office.id,
        text: office.branch_office
      }))
    ];
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al cargar sucursales:', error);
    }
  }
};

// Función para cargar productos
const getProducts = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');

    const response = await axios.get('http://127.0.0.1:8000/api/products/list', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message; // Directamente message, no message.data
    products.value = data || [];
    
    productOptions.value = [
      { value: null, text: '- Seleccionar -' },
      ...data.map((product: Product) => ({
        value: product.id,
        text: `${product.code.replace(/\r\n/g, '').trim()} - ${product.description.replace(/\r\n/g, '').trim()}`
      }))
    ];
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al cargar productos:', error);
    }
  } finally {
    isLoadingData.value = false;
  }
};

// Cargar datos al montar el componente
onMounted(() => {
  getBranchOffices();
  getProducts();
});

// Funciones para manejar productos del movimiento
const addProduct = () => {
  productCounter++;
  movementProducts.value.push({
    id: productCounter,
    product_id: null,
    quantity: 1,
    cost: 0
  });
};

// Función para manejar cambio de producto y cargar costo automáticamente
const onProductChange = (productId: number | null, movementProductId: number) => {
  const movementProduct = movementProducts.value.find((p: MovementProduct) => p.id === movementProductId);
  if (!movementProduct) return;

  movementProduct.product_id = productId;

  // Solo cargar costo automáticamente para movimientos de Salida (2) y Ajuste de Salida (4)
  const shouldLoadCost = formData.value.type_id === 2 || formData.value.type_id === 4;

  if (productId && shouldLoadCost) {
    // Si se seleccionó un producto y es un tipo que requiere costo, buscar su costo
    const selectedProduct = products.value.find((p: Product) => p.id === productId);
    if (selectedProduct && selectedProduct.cost !== undefined) {
      movementProduct.cost = selectedProduct.cost;
    } else {
      // Si no hay costo en el producto, intentar obtenerlo del servidor
      getProductCost(productId, movementProductId);
    }
  } else {
    // Si se deseleccionó el producto o no es un tipo que requiere costo automático, resetear el costo
    movementProduct.cost = 0;
  }
};

// Función para obtener el costo de un producto específico del servidor
const getProductCost = async (productId: number, movementProductId: number) => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get(`http://127.0.0.1:8000/api/kardex_values/edit/${productId}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const responseData = response.data.message;
    const movementProduct = movementProducts.value.find((p: MovementProduct) => p.id === movementProductId);
    
    if (movementProduct && responseData.status === 'success' && responseData.data && responseData.data.cost !== undefined) {
      movementProduct.cost = responseData.data.cost;
    }
    
  } catch (error: unknown) {
    console.error('Error al obtener el costo del producto:', error);
    // No mostramos error al usuario ya que es un proceso automático
  }
};

// Función para manejar cambio de tipo de movimiento
const onTypeChange = (typeId: number | null) => {
  if (typeId === 1 || typeId === 3) { // Entrada o Ajuste de Entrada
    // Buscar "ALMACEN" en las sucursales
    const almacenOffice = branchOffices.value.find((office: BranchOffice) => 
      office.branch_office.toUpperCase().includes('ALMACEN')
    );
    
    if (almacenOffice) {
      formData.value.branch_office_id = almacenOffice.id;
      isBranchOfficeDisabled.value = true;
    }
    showAlertField.value = false; // Ocultar campo de aviso
    formData.value.alert_id = 2; // Resetear a No
    
    // Para entrada y ajuste de entrada, resetear costos a 0
    movementProducts.value.forEach((product: MovementProduct) => {
      product.cost = 0;
    });
  } else if (typeId === 2) { // Solo para Salida
    formData.value.branch_office_id = null; // Resetear a "- Seleccionar -"
    isBranchOfficeDisabled.value = false;
    showAlertField.value = true; // Mostrar campo de aviso
    
    // Para salida, cargar costos automáticamente si hay productos seleccionados
    movementProducts.value.forEach((product: MovementProduct) => {
      if (product.product_id) {
        onProductChange(product.product_id, product.id);
      }
    });
  } else if (typeId === 4) { // Ajuste de Salida
    formData.value.branch_office_id = null; // Resetear a "- Seleccionar -"
    isBranchOfficeDisabled.value = false;
    showAlertField.value = false; // Ocultar campo de aviso
    formData.value.alert_id = 2; // Resetear a No
    
    // Para ajuste de salida, cargar costos automáticamente si hay productos seleccionados
    movementProducts.value.forEach((product: MovementProduct) => {
      if (product.product_id) {
        onProductChange(product.product_id, product.id);
      }
    });
  } else {
    // Para otros tipos o null
    formData.value.branch_office_id = null; // Resetear a "- Seleccionar -"
    isBranchOfficeDisabled.value = false;
    showAlertField.value = false; // Ocultar campo de aviso
    formData.value.alert_id = 2; // Resetear a No
    
    // Resetear costos
    movementProducts.value.forEach((product: MovementProduct) => {
      product.cost = 0;
    });
  }
};

const removeProduct = (productId: number) => {
  const index = movementProducts.value.findIndex((p: { id: number; product_id: number | null; quantity: number; cost: number }) => p.id === productId);
  if (index > -1) {
    movementProducts.value.splice(index, 1);
  }
};

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';

  // Validaciones específicas
  if (!formData.value.branch_office_id || formData.value.branch_office_id === null) {
    alertMessage.value = 'El campo Sucursal es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (!formData.value.type_id || formData.value.type_id === null) {
    alertMessage.value = 'El campo Tipo de Movimiento es obligatorio.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  if (movementProducts.value.length === 0) {
    alertMessage.value = 'Debe agregar al menos un producto al movimiento.';
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Validar cada producto
  for (const product of movementProducts.value) {
    if (!product.product_id || product.product_id === null) {
      alertMessage.value = 'Todos los productos deben estar seleccionados.';
      isLoading.value = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    
    if (product.quantity <= 0) {
      alertMessage.value = 'Todas las cantidades deben ser mayor a 0.';
      isLoading.value = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (product.cost < 0) {
      alertMessage.value = 'Todos los costos deben ser mayor o igual a 0.';
      isLoading.value = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
  }

  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const payload: MovementPayload = {
      branch_office_id: formData.value.branch_office_id,
      type_id: formData.value.type_id,
      products: movementProducts.value.map((product: { id: number; product_id: number | null; quantity: number; cost: number }) => ({
        product_id: product.product_id,
        quantity: product.quantity,
        cost: product.cost
      }))
    };

    // Solo incluir alert_id si es tipo Salida (2)
    if (formData.value.type_id === 2) {
      payload.alert_id = formData.value.alert_id;
    }

    await axios.post('http://127.0.0.1:8000/api/movements/store', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    localStorage.setItem('movement_created_status', '1');
    router.push('/inventory/movements');
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al crear el movimiento:', error);
      alertMessage.value = 'Error al crear el movimiento. Por favor, inténtalo de nuevo.';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/inventory/movements');
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-row>
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoadingData" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoadingData == false" variant="outlined" elevation="1" class="bg-surface">
        <v-card-text>
          <!-- Información General del Movimiento -->
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Tipo de Movimiento *</v-label>
              <v-select
                v-model="formData.type_id"
                :items="typeOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione tipo"
                density="comfortable"
                variant="outlined"
                hide-details
                @update:model-value="onTypeChange"
              ></v-select>
            </v-col>

            <v-col cols="12" lg="4">
              <v-label class="mb-2">Sucursal *</v-label>
              <v-select
                v-model="formData.branch_office_id"
                :items="branchOfficeOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione sucursal"
                density="comfortable"
                variant="outlined"
                hide-details
                :disabled="isBranchOfficeDisabled"
              ></v-select>
            </v-col>

            <v-col cols="12" lg="4" v-if="showAlertField">
              <v-label class="mb-2">¿Quiere enviar un aviso?</v-label>
              <v-select
                v-model="formData.alert_id"
                :items="alertOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione opción"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <v-col cols="12" lg="4" v-if="!showAlertField">
              <!-- Columna vacía para mantener la estructura -->
            </v-col>
          </v-row>

          <!-- Separador -->
          <v-divider class="my-6"></v-divider>

          <!-- Sección de Productos -->
          <v-row>
            <v-col cols="12">
              <div class="d-flex justify-between align-center mb-4">
                <v-btn color="primary" rounded="md" variant="flat" @click="addProduct">
                  <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Agregar Producto
                </v-btn>
              </div>
            </v-col>
          </v-row>

          <!-- Lista de Productos -->
          <v-row v-for="product in movementProducts" :key="product.id" class="mb-4">
            <v-col cols="12" lg="5">
              <v-label class="mb-2">Producto *</v-label>
              <v-select
                v-model="product.product_id"
                :items="productOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione producto"
                density="comfortable"
                variant="outlined"
                hide-details
                @update:model-value="(value) => onProductChange(value, product.id)"
              ></v-select>
            </v-col>

            <v-col cols="12" lg="2">
              <v-label class="mb-2">Cantidad *</v-label>
              <v-text-field
                v-model.number="product.quantity"
                type="number"
                min="1"
                color="primary"
                label="Cantidad"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>

            <v-col cols="12" lg="3">
              <v-label class="mb-2">Costo *</v-label>
              <v-text-field
                v-model.number="product.cost"
                type="number"
                min="0"
                step="0.01"
                color="primary"
                label="Ingrese costo"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>

            <v-col cols="12" lg="2" class="d-flex align-end">
              <v-btn 
                color="error" 
                variant="flat" 
                icon 
                rounded="md" 
                @click="removeProduct(product.id)"
                :disabled="movementProducts.length === 1"
              >
                <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
              </v-btn>
            </v-col>
          </v-row>

          <!-- Mensaje cuando no hay productos -->
          <v-row v-if="movementProducts.length === 0">
            <v-col cols="12" class="text-center py-8">
              <p class="text-grey-600">No hay productos agregados. Haga clic en "Agregar Producto" para comenzar.</p>
            </v-col>
          </v-row>

          <!-- Botones de Acción -->
          <v-row class="mt-6">
            <v-col cols="12" class="text-end">
              <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
                <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Guardar
              </v-btn>

              <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
                <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Cancelar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
