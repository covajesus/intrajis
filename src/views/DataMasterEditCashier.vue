<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Caja' });
const isLoading = ref(false);
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Cajas', disabled: false, href: '#' },
  { title: 'Editar Caja', disabled: true, href: '#' }
]);

const formData = ref({
    cashier: '',
    branch_office_id: null as number | null,
    getaway_machine_id: null as number | null,
    transbank_status_id: null as number | null,
    visibility_id: null as number | null,
    folio_segment_id: '',
    anydesk: '',
    rustdesk: ''
});

const alertMessage = ref('');
const branch_offices = ref([]);

const answers = ref([
  { value: 1, text: 'Si' },
  { value: 2, text: 'No' }
]);

const getCashier = async (id: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  try {
    const token = localStorage.getItem('accessToken');

    const response = await axios.get(`http://127.0.0.1:8000/api/cashiers/edit/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;
    formData.value = Object.assign({}, formData.value, {
      cashier: message.cashier,
      branch_office_id: message.branch_office_id,
      getaway_machine_id: message.getaway_machine_id,
      transbank_status_id: message.transbank_status_id,
      visibility_id: message.visibility_status_id,
      folio_segment_id: message.folio_segment_id,
      anydesk: message.anydesk,
      rustdesk: message.rustdesk
    });

  } catch (error) {
    console.error('Error al obtener la caja:', error);
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.cashier ||
    !formData.value.branch_office_id ||
    !formData.value.getaway_machine_id ||
    !formData.value.transbank_status_id ||
    !formData.value.visibility_id ||
    !formData.value.folio_segment_id ||
    !formData.value.anydesk ||
    !formData.value.rustdesk
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    isLoading.value = false;
    return;
  }

  const data = {
    cashier: formData.value.cashier,
    branch_office_id: formData.value.branch_office_id,
    getaway_machine_id: formData.value.getaway_machine_id,
    transbank_status_id: formData.value.transbank_status_id,
    visibility_status_id: formData.value.visibility_id,
    folio_segment_id: formData.value.folio_segment_id,
    anydesk: formData.value.anydesk,
    rustdesk: formData.value.rustdesk
  };

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/cashiers/update/' + cashierId, data, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('edit_cashier_status', '1');

    router.push('/cashiers');
  } catch (error) {
    console.error('Error al guardar la caja:', error);
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/cashiers');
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

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const route = useRoute();
const cashierId = route.params.id as string;

onMounted(async () => {
  isLoading.value = true;

  try {
    await Promise.all([
      getBranchOffices()
    ]);
    await getCashier(Number(cashierId));
  } finally {
    isLoading.value = false;
  }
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
                <v-label class="mb-2">Caja</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Caja"
                  variant="outlined"
                  density="comfortable"
                  aria-label="cashier"
                  type="text"
                  hide-details
                  v-model="formData.cashier"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Sucursal</v-label>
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
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Es una caja de Redcomercio?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.getaway_machine_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Es una caja de Transbank?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.transbank_status_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Va a estar visible?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.visibility_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                ></v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">N° del Segmento</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="N° del Segmento"
                  variant="outlined"
                  density="comfortable"
                  aria-label="folio_segment_id"
                  type="number"
                  hide-details
                  v-model="formData.folio_segment_id"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Anydesk</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Anydesk"
                  variant="outlined"
                  density="comfortable"
                  aria-label="anydesk"
                  type="text"
                  hide-details
                  v-model="formData.anydesk"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Rustdesk</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Rustdesk"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rustdesk"
                  type="text"
                  hide-details
                  v-model="formData.rustdesk"
                >
                </v-text-field>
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


