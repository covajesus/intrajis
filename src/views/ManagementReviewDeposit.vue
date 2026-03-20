<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar Depósito' });
const breadcrumbs = ref([
    { title: 'Gestión', disabled: false, href: '#' },
    { title: 'Depósitos', disabled: false, href: '#' },
    { title: 'Revisar Depósito', disabled: true, href: '#' }
]);

const payment_types = ref([
  { value: 1, payment_type: 'Depósito' },
  { value: 2, payment_type: 'Transferencia' }
]); 

const deposit_actions = ref([
  { value: 6, text: 'Revisar' },
  { value: 3, text: 'Rechazar' }
]); 

const rejection_reasons = ref([
  { value: 1, text: 'Fotografía no corresponde' },
  { value: 2, text: 'Monto no cuadra' }
]); 

const status_options = ref([
  { value: 1, text: 'No Revisado' },
  { value: 3, text: 'Rechazado' },
  { value: 6, text: 'Revisar' }
]); 

const formData = ref({
    rut: null as string | null,
    branch_office_id: null as number | null,
    total: 0 as number | null,
    collection_date: null as string | null,
    payment_type_id: null as number | null,
    deposited_amount: 0 as number | null,
    deposit_date: null as string | null,
    payment_number: null as string | null,
    collection_id: null as number | null,
    collection_amount: 0 as number | null,
    reject_reason_id: null as number | null,
});

const branch_offices = ref([]);
const alertMessage = ref('');
const file_path = ref('');
const payment_type = ref('');
const depositStatus = ref<number | null>(null);
const depositStatusText = ref<string>('');
const selectedAction = ref(6); // Por defecto "Revisar"
const isLoading = ref(false);
const rol_id = localStorage.getItem('rolId');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const saveDepositAction = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  if (selectedAction.value === 6) {
    await reviewDeposit();
  } else if (selectedAction.value === 3) {
    // Validar que se haya ingresado un mensaje de rechazo
    if (!formData.value.reject_reason_id || formData.value.reject_reason_id === null) {
      alertMessage.value = 'Por favor, seleccione el motivo del rechazo.';
      scrollToTop();
      return;
    }
    
    const confirmReject = window.confirm('¿Desea rechazar el depósito?');
    if (confirmReject) {
      await rejectDeposit(Number(router.currentRoute.value.params.id));
    }
  }
};

const reviewDeposit = async () => {
  alertMessage.value = ''; // Reseteamos el mensaje de alerta

  try {
    // Preparar datos del formulario para enviar
    const dataToSend = {
      branch_office_id: formData.value.branch_office_id,
      total: formData.value.total,
      collection_date: formData.value.collection_date,
      payment_type_id: formData.value.payment_type_id,
      deposited_amount: formData.value.deposited_amount,
      deposit_date: formData.value.deposit_date,
      payment_number: formData.value.payment_number,
      collection_id: formData.value.collection_id,
      collection_amount: formData.value.collection_amount
    };

    const response = await axios.post('http://127.0.0.1:8000/api/deposits/accept/' + router.currentRoute.value.params.id, dataToSend, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    });

    localStorage.setItem('review_deposit_status', '1');

    router.push('/deposits');
  } catch (error) {
    console.error('Error al revisar el depósito:', error);
    alert('Error al revisar el depósito.');
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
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

const getDepositSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/deposits/support/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getDeposit = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/deposits/edit/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.deposit_data);
        
        formData.value.collection_date = messageObject.deposit_data.collection_date;

        formData.value.branch_office_id = messageObject.deposit_data.branch_office_id;
        formData.value.total = messageObject.deposit_data.collection_amount;

        if (messageObject.deposit_data.payment_type_id === 1) {
          payment_type.value = 'Depósito';
          formData.value.payment_type_id = 1;
        } else {
          payment_type.value = 'Transferencia';
          formData.value.payment_type_id = 2;
        }

        console.log(payment_type)

        formData.value.deposited_amount = messageObject.deposit_data.deposited_amount;
        formData.value.deposit_date = messageObject.deposit_data.deposit_date;
        formData.value.payment_number = messageObject.deposit_data.payment_number;
        formData.value.collection_id = messageObject.deposit_data.collection_id;
        formData.value.collection_amount = messageObject.deposit_data.collection_amount;
        formData.value.deposit_date = messageObject.deposit_data.added_date;
        
        // Capturar el status del depósito
        depositStatus.value = messageObject.deposit_data.status_id;
        
        // Establecer la acción seleccionada basada en el status_id
        if (messageObject.deposit_data.status_id === 1) {
          // Si es "No Revisado", por defecto seleccionar "Revisar"
          selectedAction.value = 6;
        } else if (messageObject.deposit_data.status_id === 3) {
          // Si es "Rechazado", seleccionar "Rechazar"
          selectedAction.value = 3;
        } else if (messageObject.deposit_data.status_id === 6) {
          // Si es "Revisar", mantener "Revisar"
          selectedAction.value = 6;
        } else {
          // Por defecto, "Revisar"
          selectedAction.value = 6;
        }
        
        // Determinar el texto del estatus
        if (depositStatus.value === 1) {
          depositStatusText.value = 'No Revisado';
        } else if (depositStatus.value === 3) {
          depositStatusText.value = 'Rechazado';
          // Capturar el motivo de rechazo si existe
          if (messageObject.deposit_data.reject_reason_id) {
            formData.value.reject_reason_id = messageObject.deposit_data.reject_reason_id;
            console.log('Motivo de rechazo cargado:', messageObject.deposit_data.reject_reason_id);
          } else {
            formData.value.reject_reason_id = null;
            console.log('No se encontró motivo de rechazo en la respuesta');
          }
        } else if (depositStatus.value === 6) {
          depositStatusText.value = 'Revisar';
        }
        
        console.log('Status del depósito:', depositStatus.value, depositStatusText.value);
    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const rejectDeposit = async (id: number) => {
  alertMessage.value = '';

  try {
    // Preparar datos del formulario para enviar
    const dataToSend = {
      branch_office_id: formData.value.branch_office_id,
      total: formData.value.total,
      collection_date: formData.value.collection_date,
      payment_type_id: formData.value.payment_type_id,
      deposited_amount: formData.value.deposited_amount,
      deposit_date: formData.value.deposit_date,
      payment_number: formData.value.payment_number,
      collection_id: formData.value.collection_id,
      collection_amount: formData.value.collection_amount,
      reject_reason_id: formData.value.reject_reason_id
    };

    const response = await axios.post('http://127.0.0.1:8000/api/deposits/reject/' + router.currentRoute.value.params.id, dataToSend, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      }
    });

    localStorage.setItem('reject_deposit_status', '1');

    router.push('/deposits');
  } catch (error) {
    console.error('Error al rechazar el depósito:', error);
    alert('Error al rechazar el depósito.');
  }
};

const getBack = () => {
  router.push('/deposits');
};

// Watch para actualizar payment_type cuando cambie payment_type_id
watch(
  () => formData.value.payment_type_id,
  (newValue: number | null) => {
    if (newValue === 1) {
      payment_type.value = 'Depósito';
    } else if (newValue === 2) {
      payment_type.value = 'Transferencia';
    }
  }
);

// Watch para resetear reject_reason_id cuando se cambie la acción a "Revisar"
watch(
  () => selectedAction.value,
  (newValue: number) => {
    if (newValue === 6) {
      // Si cambia a "Revisar", resetear el motivo de rechazo
      formData.value.reject_reason_id = null;
    }
  }
);

onMounted(async () => {
    isLoading.value = true;
    try {
        await getBranchOffices();
        await getDeposit();
        await getDepositSupport();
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
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
                <v-col cols="12" lg="12">
                    <center><img :src="file_path" height="500" /></center> 
                </v-col>
            </v-row>
            <br>
            <v-divider></v-divider>
            <br>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Recaudación</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Recaudación"
                  variant="outlined"
                  density="comfortable"
                  aria-label="collection_date"
                  type="text"
                  hide-details
                  v-model="formData.collection_date"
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
                <v-label class="mb-2">Tipo de Pago</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de Pago"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.payment_type_id"
                  :items="payment_types"
                  item-title="payment_type"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="payment_type === 'Depósito'">
                <v-label class="mb-2">N° de Depósito {{ payment_type }}</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Depósito"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="text"
                  hide-details
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="payment_type === 'Transferencia'">
                <v-label class="mb-2">N° de Transferencia</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Transferencia"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="number"
                  hide-details
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="total"
                  type="number"
                  hide-details
                  v-model="formData.total"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Depositado</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Depositado"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposited_amount"
                  type="number"
                  hide-details
                  v-model="formData.deposited_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha del Depósito</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha del Depósito"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposit_date"
                  type="text"
                  hide-details
                  v-model="formData.deposit_date"
                >
                </v-text-field>
              </v-col>
              <!-- Para depósitos no procesados: mostrar select de acción -->
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Qué desea hacer con el depósito?</v-label>
                <v-select
                  color="primary"
                  single-line
                  label="Seleccione una acción"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="selectedAction"
                  :items="deposit_actions"
                  item-title="text"
                  item-value="value"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="depositStatus === 3 || selectedAction === 3">
                <v-label class="mb-2">Motivo del rechazo</v-label>
                <v-select
                  color="primary"
                  :label="depositStatus === 3 ? 'Motivo del rechazo' : 'Seleccione motivo del rechazo'"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  :readonly="depositStatus === 3"
                  v-model="formData.reject_reason_id"
                  :items="rejection_reasons"
                  item-title="text"
                  item-value="value"
                  :placeholder="depositStatus === 3 ? 'No se especificó motivo' : ''"
                >
                </v-select>
              </v-col>
            </v-row>
          </v-card-text>
          
          <v-col cols="12" class="text-end" v-if="(rol_id == 1 || rol_id == 2) && depositStatus !== 3 && depositStatus !== 6">
            <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="saveDepositAction">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar
            </v-btn>
          </v-col>
          <v-col cols="12" class="text-end" v-if="rol_id == 4">
            <v-btn color="secondary" rounded="md" variant="outlined" @click="getBack" > Regresar </v-btn>
          </v-col>
          <v-col cols="12" class="text-end" v-if="(rol_id == 1 || rol_id == 2) && (depositStatus === 3 || depositStatus === 6)">
            <v-btn color="secondary" rounded="md" variant="outlined" @click="getBack" > Regresar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


