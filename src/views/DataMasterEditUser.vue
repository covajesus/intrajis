<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiParentCard from '@/components/shared/UiParentCard.vue';

const page = ref({ title: 'Editar Usuario' });
const breadcrumbs = ref([
  { title: 'Datos Maestros', disabled: false, href: '#' },
  { title: 'Editar Usuario', disabled: true, href: '#' }
]);

const formData = ref({
  rol_id: null as number | null,
  rut: '' as string,
  full_name: '' as string,
  password: '' as string,
  email: '' as string,
  phone: '' as string
});

const alertMessage = ref('');
const rols = [
  { id: 1, rol_id: 'Administrador' },
  { id: 2, rol_id: 'Supervisor' },
  { id: 3, rol_id: 'Usuario' }
];

const submitForm = async () => {
  const token = localStorage.getItem('accessToken');
  alertMessage.value = '';

  if (
    !formData.value.rol_id ||
    !formData.value.rut ||
    !formData.value.full_name ||
    !formData.value.email ||
    !formData.value.phone
  ) {
    alertMessage.value = 'Todos los campos son obligatorios.';
    return;
  }

  try {
    const response = await axios.put(
      `http://127.0.0.1:8000/api/users/update/${userId}`,
      {
        rol_id: formData.value.rol_id,
        rut: formData.value.rut,
        full_name: formData.value.full_name,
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

    localStorage.setItem('update_user_status', '1');
    router.push('/users');
  } catch (error) {
    console.error('Error al actualizar el usuario:', error);

    if ((error as any).response && (error as any).response.data.detail === 'Could not validate credentials') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getUser = async (id: number) => {
  try {
    const token = localStorage.getItem('accessToken');

    const response = await axios.get(`http://127.0.0.1:8000/api/users/edit/${id}`, {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;
    formData.value = Object.assign({}, formData.value, {
        rut: message.user_data.rut,
        rol_id: parseInt(message.user_data.rol_id),
        full_name: message.user_data.full_name,
        email: message.user_data.email,
        phone: message.user_data.phone
    });

  } catch (error) {
    console.error('Error al obtener el usuario:', error);
  }
};

const getBack = () => {
  router.push('/users');
};

const route = useRoute();
const userId = route.params.id as string;

onMounted(() => {
  getUser(Number(userId));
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
              Actualizar
            </v-btn>

            <v-btn color="error" rounded="md" variant="outlined" @click="getBack"><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


