<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Imputar Honorario' });
const breadcrumbs = ref([
  { title: 'Honorario', disabled: false, href: '#' },
  { title: 'Imputar Honorario', disabled: false, href: '#' }
]);

const formData = ref({
  expense_type_id: null as number | null,
  period: '' as string | null
});

const expense_types = ref([]);
const alertMessage = ref('');
const alertWarningMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const fetchHonoraryData = async (id: number) => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/honoraries/edit/${id}`, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      branch_office_id: message.branch_office_id,
      honorary_reason_id: message.honorary_reason_id,
      employee_to_replace: message.employee_to_replace,
      foreigner_id: message.foreigner_id,
      replacement_employee_rut: message.replacement_employee_rut,
      replacement_employee_full_name: message.replacement_employee_full_name,
      start_date: message.start_date,
      end_date: message.end_date,
      region_id: message.region_id,
      commune_id: message.commune_id,
      address: message.address,
      bank_id: message.bank_id,
      account_number: message.account_number,
      schedule_id: message.schedule_id,
      amount: message.amount,
      observation: message.observation
    });
  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    const foundExpense = response.data.message.find((item: any) => item.id === 38);
    if (foundExpense) {
      expense_types.value = [foundExpense];
    }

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
  const token = localStorage.getItem('accessToken');

  if (!formData.value.period) {
    alertMessage.value = 'El periodo es requerida.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    return;
  }

  if (!formData.value.expense_type_id) {
    alertMessage.value = 'El tipo de gasto es requerido.';
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    return;
  }

  const fd = new FormData();

  fd.append('id', honoraryId);

  if (formData.value.period !== null) {
    fd.append('period', formData.value.period);
  }

  if (formData.value.expense_type_id !== null) {
    fd.append('expense_type_id', formData.value.expense_type_id.toString());
  }

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/impute', fd, {
      headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` }
    });

    localStorage.setItem('impute_honorary_status', '1');

    router.push('/honoraries');
  } catch (error) {
    console.error('Error al imputar el honorario:', error);
    alert('Error al subir el archivo o guardar el honorario.');
  }
};

const getBack = () => {
  router.push('/honoraries');
};

const route = useRoute();
const honoraryId = route.params.id as string;

onMounted(() => {
  getExpenseTypes();
  fetchHonoraryData(Number(honoraryId));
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
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="period"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm"> Imputar </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


