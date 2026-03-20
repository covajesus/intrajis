<script setup lang="ts">
import { ref, onMounted } from 'vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import { useCustomizerStore } from '../../../stores/customizer';

const tab = ref('111');
const customizer = useCustomizerStore();
const fullName = ref('');
const rol = ref('');

onMounted(() => {
  fullName.value = localStorage.getItem('full_name') || 'Usuario';
  rol.value = localStorage.getItem('rol') || 'Usuario';
});

const profileData1 = [
  { title: 'Editar perfil', icon: 'custom-edit' },
];

const logout = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('externalToken');
  window.location.href = '/';
};
</script>

<template>
  <div>
    <div class="d-flex align-center pa-5">
      <v-avatar size="40" class="me-2">
        <img src="@/assets/images/logo.png" width="40" alt="profile" />
      </v-avatar>
      <div>
        <h6 class="text-subtitle-1 mb-0">{{ fullName }}</h6>
        <p class="text-caption text-lightText mb-0">{{ rol }}</p>
      </div>
    </div>
    <v-tabs v-model="tab" color="primary" grow>
      <v-tab value="111">
        <div class="v-icon--start">
          <SvgSprite name="custom-user-outline" style="width: 18px; height: 18px" />
        </div>
        Perfil
      </v-tab>
    </v-tabs>
    <v-divider></v-divider>
    <perfect-scrollbar style="height: calc(100vh - 300px); max-height: 70px">
      <v-window v-model="tab">
        <v-window-item value="111">
          <v-list class="px-2" aria-label="profile list" aria-busy="true">
            <v-list-item
              @click="logout()"
              color="primary"
              :base-color="customizer.actTheme === 'dark' ? 'lightText' : 'secondary'"
              rounded="md"
            >
              <template v-slot:prepend>
                <div class="me-4">
                  <SvgSprite name="custom-logout-1" style="width: 18px; height: 18px" />
                </div>
              </template>

              <v-list-item-title class="text-h6">Cerrar Sesión</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-window-item>
      </v-window>
    </perfect-scrollbar>
  </div>
</template>