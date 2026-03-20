<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

interface SupplierBill {
  id: number;
  supplier: string;
  folio: string;
  expense_type: string;
  total: number;
  added_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Pagar Factura' });
const breadcrumbs = ref([
  { title: 'Track', disabled: false, href: '#' },
  { title: 'Pago de Facturas', disabled: false, href: '#' },
  { title: 'Pagar Factura', disabled: true, href: '#' }
]);

const payment_types = ref([
  { id: 1, payment_type: 'Depósito' },
  { id: 2, payment_type: 'Transferencia Electrónica' },
  { id: 3, payment_type: 'Cheque' },
  { id: 4, payment_type: 'PAC' },
]);

const truncateText = (text: string, maxLength: number): string => {
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + '...';
  }
  return text;
};

const formData = ref({
  branch_office_id: null as number | null,
  expense_type_id: 25,
  payment_type_id: null as number | null,
  payment_date: null as string | null,
  comment: null as string | null
});

const branch_offices = ref([]);
const total_to_pay = ref(0);
const supplier_bills = ref<SupplierBill[]>([]);
const selectedIds = ref<number[]>([]);
const selectAll = ref(false);
const alertMessage = ref('');
const alertWarningMessage = ref('');

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const getSupplierBills = async () => {
  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/received_tributary_documents/all_supplier_bills/' + supplierRut
    );
    
    const data = response.data.message;
    console.log(data);
    supplier_bills.value = data.data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de contratos:', error);
    }
  }
};

const submitForm = async () => {
  if (!formData.value.payment_type_id || !formData.value.payment_date || !formData.value.comment) {
    alert('Todos los campos son obligatorios.');
    return;
  }

  if (selectedIds.value.length === 0) {
    alert('Debes seleccionar al menos un sinisestro.');
    return;
  }

  const selectedBills = selectedIds.value.map((id: number) => ({ id }));

  const data = {
    payment_type_id: formData.value.payment_type_id,
    payment_date: formData.value.payment_date,
    comment: formData.value.comment,
    selected_bills: selectedBills,
  };

  try {
    console.log(data)
    const response = await axios.post('http://127.0.0.1:8000/api/received_tributary_documents/pay', 
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      });

    localStorage.setItem('pay_received_tributary_document_status', '1');

    router.push('/pay_received_tributary_documents');
  } catch (error) {
    console.error('Error al enviar el formulario:', error);
    alert('Error al enviar el formulario.');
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

const downloadTributaryDocument = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(`http://127.0.0.1:8000/api/received_tributary_documents/download/${id}`, {
      headers: {
        accept: 'application/json'
      }
    });

    console.log(response.data.message);

    if (response.data.message === null) {
      alertMessage.value = 'La factura no contiene PDF para descargar.';
      return;
    }

    // Obtener el nombre y el contenido del archivo desde la respuesta
    const { file_name, file_data } = response.data.message;

    // Convertir el contenido del archivo (base64) a un Blob
    const byteCharacters = atob(file_data); // Decodificar base64
    const byteArrays = [];

    // Convertir base64 en bytes
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    // Crear un Blob con los bytes del archivo
    const blob = new Blob(byteArrays, { type: 'application/octet-stream' });

    // Crear una URL temporal para el archivo descargado
    const downloadUrl = URL.createObjectURL(blob);

    // Crear un enlace temporal para forzar la descarga
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name; // Usamos el nombre original con su extensión
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Limpiar la URL creada
    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la patente:', error);
    }
  }
};

const handleRowSelection = (id: number, total: number): void => {
  // Seleccionar o deseleccionar un checkbox individual
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
    total_to_pay.value = total_to_pay.value - total;
  } else {
    selectedIds.value.push(id);
    total_to_pay.value = total_to_pay.value + total;
  }

  // Verificar si todos los checkboxes están seleccionados
  selectAll.value = selectedIds.value.length === supplier_bills.value.length;
};

const handleSelectAll = (): void => {
  if (selectAll.value) {
    // Seleccionar todos los checkboxes
    selectedIds.value = supplier_bills.value.map((bill) => bill.id);
    // Sumar todos los montos
    total_to_pay.value = supplier_bills.value.reduce((total, bill) => total + bill.total, 0);
  } else {
    // Deseleccionar todos los checkboxes
    selectedIds.value = [];
    // Restablecer el total a 0
    total_to_pay.value = 0;
  }
};

watch(selectedIds, (newSelectedIds) => {
  // Sincronizar selectAll cuando cambie selectedIds
  selectAll.value = newSelectedIds.length === supplier_bills.value.length;
});

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

const getBack = () => {
  router.push('/created_subscriber_bills');
};

const route = useRoute();
const supplierRut = route.params.id as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getBranchOffices();
  getSupplierBills();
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
              <v-col cols="12" lg="12">
                <v-table class="bordered-table rounded-0" hover>
                  <thead class="bg-containerBg">
                    <tr>
                        <th class="text-start text-uppercase text-caption font-weight-bold">
                          <input
                            v-model="selectAll"
                            @change="handleSelectAll"
                            type="checkbox"
                            aria-label="select-all"
                          />
                        </th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Proveedor</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Cuenta</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Monto Bruto</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold"></th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="supplier_bill in supplier_bills" :key="supplier_bill.id">
                      <td style="font-size:10px !important;">
                        <input
                          type="checkbox"
                          :checked="selectedIds.includes(supplier_bill.id)"
                          @change="handleRowSelection(supplier_bill.id, supplier_bill.total)"
                          aria-label="select-row"
                        />
                      </td>
                      <td style="font-size:10px !important;">{{ truncateText(supplier_bill.supplier, 30) }}</td>
                      <td style="font-size:10px !important;">{{ supplier_bill.folio }}</td>
                      <td style="font-size:10px !important;">{{ supplier_bill.expense_type }}</td>
                      <td style="font-size:10px !important;">$. {{ formatNumber(supplier_bill.total) }}</td>
                      <td style="font-size:10px !important;">{{ formatDate(supplier_bill.added_date) }}</td>
                      <td>
                        <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Descargar documento tributario" @click="downloadTributaryDocument(supplier_bill.id)">
                          <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                        </v-btn>
                      </td>
                    </tr>
                  </tbody> 
                </v-table>
              </v-col>
              <v-divider></v-divider>
              <v-col cols="12" lg="12">
                <v-label class="mb-2"><strong>Total a pagar: &nbsp;</strong> $. {{ formatNumber(total_to_pay) }}</v-label>
              </v-col>
              <v-col cols="12" lg="4">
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
              <v-col cols="12" lg="4">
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Comentario (Banco - N° de Transferencia)</v-label>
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


