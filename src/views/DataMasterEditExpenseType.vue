<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Tipo de Cuenta' });
const isLoading = ref(false);
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Tipos de Cuentas', disabled: false, href: '#' },
  { title: 'Editar Tipos de Cuenta', disabled: true, href: '#' }
]);

const formData = ref({
  expense_type: '',
  capitulation_visibility_id: null,
  eerr_visibility_id: null,
  track_visibility_id: null,
  accounting_account: '',
  type: null,
  group_detail: null
});

const alertMessage = ref('');
const group_details = ref([]);

const answers = ref([
  { value: 1, text: 'Si' },
  { value: 2, text: 'No' }
]);

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';
  if (!accessToken) {
    alertMessage.value = 'No se encontrí el token de acceso.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.expense_type) {
    alertMessage.value = 'El campo "Tipo de Cuenta" es obligatorio.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.accounting_account) {
    alertMessage.value = 'El campo "Número de Cuenta" es obligatorio.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.capitulation_visibility_id) {
    alertMessage.value = 'El campo "¿Va a estar visible en Rendición?" es obligatorio.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.eerr_visibility_id) {
    alertMessage.value = 'El campo "¿Va a estar visible en EERR?" es obligatorio.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.track_visibility_id) {
    alertMessage.value = 'El campo "¿Va a estar visible en Track DTE?" es obligatorio.';
    isLoading.value = false;
    return;
  }
  const data = {
    id: expense_typeId,
    expense_type: formData.value.expense_type,
    accounting_account: formData.value.accounting_account,
    capitulation_visibility_id: formData.value.capitulation_visibility_id,
    eerr_visibility_id: formData.value.eerr_visibility_id,
    track_visibility_id: formData.value.track_visibility_id,
    type: formData.value.type,
    group_detail: formData.value.group_detail
  };

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/expense_types/update', data, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('edit_expense_type_status', '1');

    router.push('/expense_types');
  } catch (error) {
    console.error('Error al guardar el tipo de gasto:', error);
  } finally {
    isLoading.value = false;
  }
};

const fetchExpenseTypeData = async (id: number) => {
  isLoading.value = true;
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/expense_types/edit/${id}`);

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    console.log(message);

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
      expense_type: message.expense_type,
      accounting_account: message.accounting_account,
      capitulation_visibility_id: parseInt(message.capitulation_visibility_id),
      eerr_visibility_id: parseInt(message.eerr_visibility_id),
      track_visibility_id: parseInt(message.track_visibility_id),
      type: message.type,
      group_detail: message.group_detail
    });
  } catch (error) {
    console.error('Error al obtener el tipo de cuenta:', error);
  } finally {
    isLoading.value = false;
  }
};

const getGroupDetails = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/group_details/list',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    group_details.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getBack = () => {
  router.push('/expense_types');
};

const route = useRoute();
const expense_typeId = route.params.id as string;

onMounted(() => {
  getGroupDetails();
  fetchExpenseTypeData(Number(expense_typeId));
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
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
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Cuenta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Tipo de Cuenta"
                  variant="outlined"
                  density="comfortable"
                  aria-label="expense_type"
                  type="text"
                  hide-details
                  v-model="formData.expense_type"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Número de Cuenta</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Número de Cuenta"
                  variant="outlined"
                  density="comfortable"
                  aria-label="accounting_account"
                  type="text"
                  hide-details
                  v-model="formData.accounting_account"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Tipo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="type"
                  type="number"
                  hide-details
                  v-model="formData.type"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Detalle del Grupo</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.group_detail"
                  :items="group_details"
                  item-title="group_detail"
                  item-value="id"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Va a estar visible en Rendición?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.capitulation_visibility_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Va a estar visible en EERR?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.eerr_visibility_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Va a estar visible en Track DTE?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.track_visibility_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Actualizar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


