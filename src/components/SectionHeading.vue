<script setup>
import { Plus } from "@lucide/vue";
defineProps({
  id: String,
  kicker: String,
  title: String,
  description: String,
  addLabel: { type: String, default: "新增" },
});
defineEmits(["add"]);
</script>

<template>
  <div class="section-heading">
    <div class="heading-copy">
      <p class="section-kicker">{{ kicker }}</p>
      <h2 :id="id">{{ title }}</h2>
      <p v-if="description" class="section-description">{{ description }}</p>
    </div>
    <button
      class="add-button"
      type="button"
      :aria-label="`${addLabel}${title}`"
      @click="$emit('add')"
    >
      <Plus :size="16" />{{ addLabel }}
    </button>
  </div>
</template>
