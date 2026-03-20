<script setup lang="ts">
import { defineProps } from 'vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

type MenuItem = {
  title?: string;
  icon?: string;
  to?: string;
  disabled?: boolean;
  subCaption?: string;
  chip?: string;
  chipColor?: string;
  chipVariant?: string;
  chipIcon?: string;
};

const props = defineProps({
  item: { type: Object as () => MenuItem, required: true },
  level: { type: Number, default: 0 }
});

// Función que detecta si el enlace es externo
const isExternal = (url?: string) => !!url && /^https?:\/\//i.test(url);
</script>

<template>
  <v-list-item
    v-if="isExternal(props.item.to)"
    :href="props.item.to"
    target="_blank"
    rel="noopener"
    rounded
    color="primary"
    :disabled="props.item.disabled"
    link
  >
    <template #prepend>
      <SvgSprite :name="props.item.icon || ''" :level="props.level" />
    </template>
    <v-list-item-title>{{ $t(props.item.title) }}</v-list-item-title>
    <v-list-item-subtitle v-if="props.item.subCaption" class="text-caption mt-0 hide-menu">
      {{ props.item.subCaption }}
    </v-list-item-subtitle>
    <template #append v-if="props.item.chip">
      <v-chip
        :color="props.item.chipColor"
        :border="props.item.chipVariant === 'tonal' ? `${props.item.chipColor} solid thin opacity-50` : ''"
        class="sidebarchip hide-menu"
        size="small"
        :variant="props.item.chipVariant"
        :prepend-icon="props.item.chipIcon"
      >
        {{ props.item.chip }}
      </v-chip>
    </template>
  </v-list-item>

  <v-list-item
    v-else
    :to="props.item.to || '#'"
    rounded
    color="primary"
    :disabled="props.item.disabled"
    link
  >
    <template #prepend>
      <SvgSprite :name="props.item.icon || ''" :level="props.level" />
    </template>
    <v-list-item-title>{{ $t(props.item.title) }}</v-list-item-title>
    <v-list-item-subtitle v-if="props.item.subCaption" class="text-caption mt-0 hide-menu">
      {{ props.item.subCaption }}
    </v-list-item-subtitle>
    <template #append v-if="props.item.chip">
      <v-chip
        :color="props.item.chipColor"
        :border="props.item.chipVariant === 'tonal' ? `${props.item.chipColor} solid thin opacity-50` : ''"
        class="sidebarchip hide-menu"
        size="small"
        :variant="props.item.chipVariant"
        :prepend-icon="props.item.chipIcon"
      >
        {{ props.item.chip }}
      </v-chip>
    </template>
  </v-list-item>
</template>
