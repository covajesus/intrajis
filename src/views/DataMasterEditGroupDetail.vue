<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Crear Detalle de Grupo' });
const isLoading = ref(false);
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Detalles de Grupos', disabled: false, href: '#' },
  { title: 'Crear Detalle de Grupo', disabled: true, href: '#' }
]);

const formData = ref({
    group_detail: ''
});

const fetchGroupDetail = async (id: number) => {
  isLoading.value = true;
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/group_details/edit/${id}`);

    const message = typeof response.data.message === 'string' ? JSON.parse(response.data.message) : response.data.message;

    console.log(message);

    // Si se requieren los datos en el formulario, asignarlos
    formData.value = Object.assign({}, formData.value, {
        group_detail: message.group_detail
    });
  } catch (error) {
    console.error('Error al obtener el tipo de cuenta:', error);
  } finally {
    isLoading.value = false;
  }
};

const alertMessage = ref('');

const submitForm = async () => {
  isLoading.value = true;
  const accessToken = localStorage.getItem('accessToken');
  alertMessage.value = '';
  if (!accessToken) {
    alertMessage.value = 'No se encontrí el token de acceso.';
    isLoading.value = false;
    return;
  }
  if (!formData.value.group_detail) {
    alertMessage.value = 'El campo "Detalle de Grupo" es obligatorio.';
    isLoading.value = false;
    return;
  }
  const data = {
    id: group_detailId,
    group_detail: formData.value.group_detail
  };

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/group_details/update', data, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    localStorage.setItem('edit_group_detail_status', '1');

    router.push('/group_details');
  } catch (error) {
    console.error('Error al guardar el detalle de grupo:', error);
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/group_details');
};

const route = useRoute();
const group_detailId = route.params.id as string;

onMounted(() => {
  fetchGroupDetail(Number(group_detailId));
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
                <v-label class="mb-2">Detalle de Grupo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Detalle de Grupo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="group_detail"
                  type="text"
                  hide-details
                  v-model="formData.group_detail"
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


