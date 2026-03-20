<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { watch } from 'vue';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Crear Usuario' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Crear Usuario', disabled: true, href: '#' }
]);

const formData = ref({
  rol_id: null as number | null,
  rut: '' as string,
  branch_office_id: null as number | null,
  full_name: '' as string,
  password: '' as string,
  email: '' as string,
  phone: '' as string
});

const alertMessage = ref('');
const branch_offices = ref([]);
const rols = [
  { id: 2, rol_id: 'Administrador' },
  { id: 3, rol_id: 'Supervisor' },
  { id: 4, rol_id: 'Usuario' }
];

const submitForm = async () => {
  const token = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.rol_id ||
    !formData.value.rut ||
    !formData.value.full_name ||
    !formData.value.password ||
    !formData.value.email ||
    !formData.value.phone
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  try {
    const response = await axios.post(
      'http://127.0.0.1:8000/api/users/store',
      {
        rol_id: formData.value.rol_id,
        branch_office_id: formData.value.branch_office_id,
        rut: formData.value.rut,
        full_name: formData.value.full_name,
        password: formData.value.password,
        email: formData.value.email,
        phone: formData.value.phone
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      }
    );

    localStorage.setItem('create_user_status', '1');
    router.push('/users');
  } catch (error) {
    console.error('Error al guardar el usuario:', error);

    if ((error as any).response && (error as any).response.data.detail === 'Could not validate credentials') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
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

onMounted(() => {
  getBranchOffices();
});

watch(() => formData.value.rol_id, (newVal) => {
  console.log('rol_id changed to:', newVal);
});

const getBack = () => {
  router.push('/users');
};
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT del Usuario</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Usuario"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.rut"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Rol</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Rol"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.rol_id"
                  :items="rols"
                  item-title="rol_id"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4" v-if="formData.rol_id === 4">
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Nombre Completo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre Completo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="full_name"
                  type="text"
                  hide-details
                  v-model="formData.full_name"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Contraseña</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Contraseña"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rut"
                  type="password"
                  hide-details
                  v-model="formData.password"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Correo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="email"
                  type="email"
                  hide-details
                  v-model="formData.email"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Teléfono</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono"
                  variant="outlined"
                  density="comfortable"
                  aria-label="phone"
                  type="text"
                  hide-details
                  v-model="formData.phone"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


