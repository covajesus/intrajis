<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Revisar DTE' });
const breadcrumbs = ref([
    { title: 'Track', disabled: false, href: '#' },
    { title: 'Emitidas', disabled: false, href: '#' },
    {  title: 'Abonados', disabled: false, href: '#' },
    { title: 'Revisar DTE', disabled: true, href: '#' }
]);

const payment_types = ref([
  { id: 1, payment_type: 'Depósito' },
  { id: 2, payment_type: 'Transferencia Electrónica' }
]);

const formData = ref({
    branch_office_id: null as number | null,
    expense_type_id: 25,
    payment_type_id: null as number | null,
    payment_date: null as string | null,
    comment: null as string | null,
    amount: 0,
    period: null as string | null,
});

const branch_offices = ref([]);
const expense_types = ref([]);
const alertMessage = ref('');
const alertWarningMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const fetchCustomerTicketBillData = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_tickets_bills/edit/${id}`);

    const message = typeof response.data.message === 'string'
      ? JSON.parse(response.data.message)
      : response.data.message;

    if (message && message.customer_ticket_bill_data) {
      const { customer_ticket_bill_data } = message;

      const total = customer_ticket_bill_data.chip_id === 1
        ? customer_ticket_bill_data.total - 5000 
        : customer_ticket_bill_data.total;


      const period = customer_ticket_bill_data.period.split('-');
      const year = period[1];
      const month = period[0].length === 1 ? `0${period[0]}` : period[0];
      const formattedPeriod = `${year}-${month}`;
      console.log(formattedPeriod);

      // Actualizar formData
      formData.value = {
        ...formData.value,
        branch_office_id: parseInt(customer_ticket_bill_data.branch_office_id),
        amount: total,
        period: formattedPeriod,
      };
    } else {
      console.warn('El mensaje no contiene los datos esperados.');
    }
  } catch (error) {
    console.error('Error al obtener los datos del ticket:', error);
  }
};

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    expense_types.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los tipos de gastos:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  alertMessage.value = '';
  alertWarningMessage.value = ''; 

  // validación de los campos
  if (
    formData.value.expense_type_id  === null ||
    formData.value.payment_type_id === null ||
    !formData.value.payment_date ||
    !formData.value.comment
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    scrollToTop(); // Desplazamos al inicio de la página
    return;
  }

  // Crear el objeto JSON con los datos
  const data = {
    id: ticketId,
    expense_type_id: formData.value.expense_type_id,
    payment_type_id: formData.value.payment_type_id,
    payment_date: formData.value.payment_date,
    comment: formData.value.comment,
    period: formData.value.period,
  };
  console.log(data)
  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customer_tickets_bills/change_status',
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );

    // Almacenamos el estado de la creación del contrato
    localStorage.setItem('change_customer_ticket_bill_status', '1');

    // Redirigir a la página de contratos si todo salií bien
    router.push('/created_subscriber_tickets_bills');
  } catch (error) {
    console.error('Error al actualizar la boleta:', error);
    alert('Error al actualizar la boleta.');
  }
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

const getBack = () => {
  router.push('/created_subscriber_tickets_bills');
};

const route = useRoute();
const ticketId = route.params.id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
  getExpenseTypes();
  fetchCustomerTicketBillData(Number(ticketId));
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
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
                  disabled
                  >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Bruto (CLP)</v-label>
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
                <v-label class="mb-2">Tipo de Cuenta</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Tipo de Cuenta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                  >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Pago</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Tipo de Pago"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.payment_type_id"
                  :items="payment_types"
                  item-title="payment_type"
                  item-value="id"
                  >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha de Pago</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Fecha de Pago"
                    variant="outlined"
                    density="comfortable"
                    aria-label="payment_date"
                    type="date"
                    hide-details
                    v-model="formData.payment_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Comentario (Banco - N° de Depósito)</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Comentario"
                    variant="outlined"
                    density="comfortable"
                    aria-label="comment"
                    type="text"
                    hide-details
                    v-model="formData.comment"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                    color="primary"
                    single-line
                    label="Periodo"
                    variant="outlined"
                    density="comfortable"
                    aria-label="payment_date"
                    type="month"
                    hide-details
                    v-model="formData.period"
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
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


