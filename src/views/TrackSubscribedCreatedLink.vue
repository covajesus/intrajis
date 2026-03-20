<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-row>
    <v-col cols="12">
      <v-card elevation="10" class="withbg">
        <v-card-item>
          <div class="d-sm-flex align-center justify-space-between">
            <div>
              <v-card-title class="text-h5">{{ page.title }}</v-card-title>
              <v-card-subtitle>Crear enlace para factura imputada por pagar</v-card-subtitle>
            </div>
          </div>
        </v-card-item>
        <v-divider></v-divider>
        
        <!-- Contenido principal -->
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="billData.bill_number"
                label="Número de Factura"
                variant="outlined"
                readonly
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="billData.customer_name"
                label="Cliente"
                variant="outlined"
                readonly
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="billData.amount"
                label="Monto"
                variant="outlined"
                readonly
              />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field
                v-model="billData.status"
                label="Estado"
                variant="outlined"
                readonly
              />
            </v-col>
            <v-col cols="12">
              <v-textarea
                v-model="linkData.description"
                label="Descripción del enlace"
                variant="outlined"
                placeholder="Ingrese una descripción para el enlace"
                rows="3"
              />
            </v-col>
            <v-col cols="12">
              <v-text-field
                v-model="linkData.url"
                label="URL del enlace"
                variant="outlined"
                placeholder="https://ejemplo.com"
              />
            </v-col>
            <v-col cols="12">
              <v-select
                v-model="linkData.link_type"
                :items="linkTypes"
                item-title="name"
                item-value="id"
                label="Tipo de enlace"
                variant="outlined"
              />
            </v-col>
          </v-row>
        </v-card-text>
        
        <!-- Botones de acción -->
        <v-card-actions class="pa-4">
          <v-row>
            <v-col cols="12" class="d-flex justify-end">
              <v-btn 
                color="success" 
                rounded="md" 
                variant="flat" 
                class="me-4" 
                :loading="isLoading"
                @click="createLink"
              >
                <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Crear Enlace
              </v-btn>
              
              <v-btn 
                color="error" 
                rounded="md" 
                variant="outlined" 
                @click="goBack"
              >
                <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Cancelar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';

// Components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();
const route = useRoute();

// Page data
const page = ref({
  title: 'Crear Enlace para Factura'
});

const breadcrumbs = ref([
  {
    text: 'Dashboard',
    disabled: false,
    href: '/dashboard'
  },
  {
    text: 'Track Abonados',
    disabled: false,
    href: '/track-subscriber-created-bills'
  },
  {
    text: 'Crear Enlace',
    disabled: true,
    href: '#'
  }
]);

// Reactive data
const isLoading = ref(false);
const billId = ref<number>(0);

// Bill data (readonly)
const billData = ref({
  bill_number: '',
  customer_name: '',
  amount: '',
  status: ''
});

// Link data (editable)
const linkData = ref({
  description: '',
  url: '',
  link_type: null as number | null
});

// Link types
const linkTypes = ref([
  { id: 1, name: 'Enlace de pago' },
  { id: 2, name: 'Documentación' },
  { id: 3, name: 'Formulario' },
  { id: 4, name: 'Otro' }
]);

// Methods
const getBillData = async () => {
  try {
    isLoading.value = true;
    
    const response = await axios.get(`http://127.0.0.1:8000/api/customer_bills/${billId.value}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (response.data && response.data.customer_bill) {
      const bill = response.data.customer_bill;
      billData.value = {
        bill_number: bill.bill_number || '',
        customer_name: bill.customer_name || '',
        amount: bill.amount ? `$${bill.amount.toLocaleString()}` : '',
        status: bill.status_description || ''
      };
    }
  } catch (error) {
    console.error('Error al obtener datos de la factura:', error);
    // Handle error - maybe show notification
  } finally {
    isLoading.value = false;
  }
};

const createLink = async () => {
  try {
    if (!linkData.value.url || !linkData.value.description) {
      // Show validation error
      return;
    }

    isLoading.value = true;

    const payload = {
      bill_id: billId.value,
      url: linkData.value.url,
      description: linkData.value.description,
      link_type: linkData.value.link_type
    };

    await axios.post('http://127.0.0.1:8000/api/customer_bill_links', payload, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    // Success - go back to previous page
    router.push('/track-subscriber-created-bills');
    
  } catch (error) {
    console.error('Error al crear enlace:', error);
    // Handle error - maybe show notification
  } finally {
    isLoading.value = false;
  }
};

const goBack = () => {
  router.push('/track-subscriber-created-bills');
};

// Lifecycle
onMounted(() => {
  billId.value = Number(route.params.id);
  if (billId.value) {
    getBillData();
  }
});
</script>
