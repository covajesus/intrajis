<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);
const rol_id = ref(parseInt(localStorage.getItem('rol_id') || '0'));

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Nota de Crédito de DTE' });
const breadcrumbs = ref([
    { title: 'Track', disabled: false, href: '#' },
    { title: 'Emitidas', disabled: false, href: '#' },
    {  title: 'Abonados', disabled: false, href: '#' },
    { title: 'Crear Nota de Crédito de DTE', disabled: true, href: '#' }
]);

const reasons = ref([
  { id: null, reason: '- Seleccionar -' },
  { id: 1, reason: 'Error en la emisión del documento' },
  { id: 2, reason: 'Cliente informa que se retira' },
  { id: 3, reason: 'Cliente en periodo de vacaciones o teletrabajo' },
  { id: 4, reason: 'Duplicidad en el cobro' },
  { id: 5, reason: 'Licencia mídica' },
]);

const formData = ref({
    folio: '',
    amount: 0,
    added_date: '',
    reason_id: null as number | null,
});
const alertMessage = ref('');
const alertWarningMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const formatDateToISO = (dateString: string): string => {
  const [day, month, year] = dateString.split('-');
  return `${year}-${month}-${day}`;
};

const fetchCustomerTicketBillData = async (id: number) => {
  isLoading.value = true;

  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_tickets_bills/edit/${id}`);

    const message = typeof response.data.message === 'string'
      ? JSON.parse(response.data.message)
      : response.data.message;

    if (message && message.customer_ticket_bill_data) {
      const { customer_ticket_bill_data } = message;

      formData.value = {
        folio: customer_ticket_bill_data.folio,
        amount: customer_ticket_bill_data.total,
        added_date: formatDateToISO(customer_ticket_bill_data.added_date),
      };
    } else {
      console.warn('El mensaje no contiene los datos esperados.');
    }
  } catch (error) {
    console.error('Error al obtener los datos de la factura:', error);
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';
  alertWarningMessage.value = ''; 
  // validación de los campos
  if (
    formData.value.reason_id  === undefined
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    scrollToTop(); // Desplazamos al inicio de la página
    isLoading.value = false;
    return;
  }

  // Crear el objeto JSON con los datos
  const data = {
    id: ticketbillId,
    reason_id: formData.value.reason_id
  };

  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets_bills/generate_credit_note',
      data,
      {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      }
    );

    if (response.data.message == 'Creditnote was not created') {
      alertMessage.value = 'La nota de crédito no pudo ser creada.';
      scrollToTop(); // Desplazamos al inicio de la página
      return;
    }

    // Almacenamos el estado de la creación del contrato con mensaje según el rol
    if (rol_id.value === 4) {
      localStorage.setItem('credit_note_customer_ticket_bill_status', '1');
      localStorage.setItem('credit_note_message', 'Nota de crédito solicitada éxitosamente');
    } else {
      localStorage.setItem('credit_note_customer_ticket_bill_status', '1');
    }

    // Redirigir a la página de contratos si todo salií bien
    router.push('/created_subscriber_tickets_bills');
  } catch (error) {
    console.error('Error al actualizar el DTE:', error);
    alert('Error al actualizar el DTE.');
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/created_subscriber_tickets_bills');
};

const route = useRoute();
const ticketbillId = route.params.id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  fetchCustomerTicketBillData(Number(ticketbillId));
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
                <v-label class="mb-2">Folio</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Folio"
                  variant="outlined"
                  density="comfortable"
                  aria-label="folio"
                  type="number"
                  hide-details
                  v-model="formData.folio"
                  disabled
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Bruto</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Bruto"
                  variant="outlined"
                  density="comfortable"
                  aria-label="amount"
                  type="text"
                  hide-details
                  v-model="formData.amount"
                  disabled
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha del Dte</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Fecha ded Dte"
                    variant="outlined"
                    density="comfortable"
                    aria-label="added_date"
                    type="date"
                    hide-details
                    v-model="formData.added_date"
                    disabled
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">¿Por aquí se genera la nota de crédito?</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una razón"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.reason_id"
                  :items="reasons"
                  item-title="reason"
                  item-value="id"
                  >
                </v-select>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Generar </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


