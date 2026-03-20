<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Editar Etiqueta' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Etiquetas', disabled: false, href: '/tags' },
  { title: 'Editar Etiqueta', disabled: true, href: '#' }
]);

const isLoading = ref(true);
const alertMessage = ref('');
const tagId = route.params.id as string;

const formData = ref({
  tag: '',
  description: '',
  color: '#1976D2',
  visibility_id: 1,
  branch_office_id: null
});

const branch_offices = ref([]);

const visibility_statuses = ref([
  { id: 1, status: 'Visible' },
  { id: 2, status: 'Oculto' }
]);

const colors = ref([
  { value: '#1976D2', text: 'Azul' },
  { value: '#4CAF50', text: 'Verde' },
  { value: '#FF9800', text: 'Naranja' },
  { value: '#F44336', text: 'Rojo' },
  { value: '#9C27B0', text: 'Morado' },
  { value: '#00BCD4', text: 'Cyan' },
  { value: '#FFEB3B', text: 'Amarillo' },
  { value: '#795548', text: 'Café' },
  { value: '#607D8B', text: 'Gris' }
]);

const fetchTagData = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/tags/edit/${tagId}`, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });

    const data = JSON.parse(response.data.message);
    formData.value = {
      tag: data.tag,
      description: data.description || '',
      color: data.color,
      visibility_id: data.visibility_id,
      branch_office_id: data.branch_office_id
    };
  } catch (error) {
    console.error('Error al obtener los datos de la etiqueta:', error);
    alertMessage.value = 'Error al cargar los datos de la etiqueta';
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  const confirmation = confirm('¿Está seguro que quiere actualizar esta etiqueta?');
  if (!confirmation) return;
  
  alertMessage.value = '';
  const token = localStorage.getItem('accessToken');

  try {
    const response = await axios.patch(`http://127.0.0.1:8000/api/tags/update/${tagId}`, formData.value, {
      headers: { 
        'Content-Type': 'application/json', 
        Authorization: `Bearer ${token}` 
      }
    });

    localStorage.setItem('edit_tag_status', '1');
    router.push('/tags');
  } catch (error) {
    console.error('Error al actualizar la etiqueta:', error);
    alert('Error al actualizar la etiqueta.');
  }
};

const getBack = () => {
  router.push('/tags');
};

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

onMounted(() => {
  getBranchOffices();
  fetchTagData();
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
            <h5 class="text-subtitle-1 mb-0">Datos de la Etiqueta</h5>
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
                  required
                />
              </v-col>
              
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Nombre de la Etiqueta</v-label>
                <v-text-field
                  color="primary"
                  label="Nombre de la Etiqueta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.tag"
                  required
                />
              </v-col>
              
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Color</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Color"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.color"
                  :items="colors"
                  item-title="text"
                  item-value="value"
                >
                  <template v-slot:selection="{ item }">
                    <v-chip :color="item.value" label size="small">
                      {{ item.title }}
                    </v-chip>
                  </template>
                  <template v-slot:item="{ props, item }">
                    <v-list-item v-bind="props">
                      <template v-slot:prepend>
                        <v-chip :color="item.value" label size="small" class="mr-2">
                          &nbsp;&nbsp;&nbsp;
                        </v-chip>
                      </template>
                    </v-list-item>
                  </template>
                </v-select>
              </v-col>

              <v-col cols="12" lg="6">
                <v-label class="mb-2">Estado</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Estado"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.visibility_id"
                  :items="visibility_statuses"
                  item-title="status"
                  item-value="id"
                />
              </v-col>

              <v-col cols="12" lg="12">
                <v-label class="mb-2">Descripción</v-label>
                <v-textarea
                  color="primary"
                  label="Descripción (opcional)"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.description"
                  rows="3"
                />
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Actualizar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
