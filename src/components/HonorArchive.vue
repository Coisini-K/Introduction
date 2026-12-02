<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Search,
  X,
} from "@lucide/vue";
import SectionHeading from "./SectionHeading.vue";
import { safeWebUrl } from "../data/editorSchema";
const props = defineProps({
  honors: { type: Array, required: true },
  manageMode: Boolean,
});
defineEmits(["add", "edit"]);

const levels = ["全部奖项", "一等奖", "二等奖", "三等奖", "优秀奖", "其他荣誉"];
const milestones = [
  {
    year: "2022",
    title: "从校园出发",
    detail: "以财经素养竞赛为起点，建立持续参赛与复盘的习惯。",
  },
  {
    year: "2023",
    title: "积累与担当",
    detail: "奖学金、学生工作与校园实践，让成长不止于专业能力。",
  },
  {
    year: "2024",
    title: "跨向技术赛场",
    detail: "网页开发、云计算与视觉设计，多方向探索能力边界。",
  },
  {
    year: "2025",
    title: "走向更大的舞台",
    detail: "在人工智能、创新创业与数字技术赛事中持续突破。",
  },
];

const query = ref("");
const level = ref(levels[0]);
const activeHonor = ref(null);
const closeButton = ref(null);
const dialog = ref(null);
let previousFocus = null;
let previousOverflow = "";
let scrollLocked = false;

const filteredHonors = computed(() => {
  const needle = query.value.trim().toLowerCase();
  return props.honors.filter((honor) => {
    const matchesLevel =
      level.value === levels[0] ||
      (level.value === "其他荣誉"
        ? !levels.slice(1, 5).includes(honor.level)
        : honor.level === level.value);
    const matchesQuery =
      !needle ||
      `${honor.title} ${honor.subtitle} ${honor.category} ${honor.year} ${honor.level}`
        .toLowerCase()
        .includes(needle);
    return matchesLevel && matchesQuery;
  });
});
const activeIndex = computed(() =>
  filteredHonors.value.findIndex((honor) => honor.id === activeHonor.value?.id),
);
const assetUrl = (path) =>
  path?.startsWith("https://")
    ? safeWebUrl(path)
    : path
      ? `${import.meta.env.BASE_URL}honors/${path}`
      : "";
const coverUrl = (honor) => assetUrl(honor.cover || honor.file);
const viewUrl = (honor) => assetUrl(honor.view || honor.file);

function openHonor(honor, event) {
  previousFocus = event.currentTarget;
  activeHonor.value = honor;
  nextTick(() => closeButton.value?.focus());
}

function closeHonor() {
  activeHonor.value = null;
  nextTick(() => previousFocus?.focus());
}

function move(direction) {
  if (activeIndex.value < 0) return;
  const next =
    (activeIndex.value + direction + filteredHonors.value.length) %
    filteredHonors.value.length;
  activeHonor.value = filteredHonors.value[next];
}

function onKeydown(event) {
  if (!activeHonor.value) return;
  if (event.key === "Escape") {
    event.preventDefault();
    closeHonor();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    move(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    move(1);
  } else if (event.key === "Tab") {
    const controls = [...dialog.value.querySelectorAll("button")];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

watch(activeHonor, (honor) => {
  if (honor && !scrollLocked) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    scrollLocked = true;
  } else if (!honor && scrollLocked) {
    document.body.style.overflow = previousOverflow;
    scrollLocked = false;
  }
});

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = previousOverflow;
});
</script>

<template>
  <section id="awards" class="honors-section" aria-labelledby="awards-title">
    <div class="honors-inner">
      <SectionHeading
        id="awards-title"
        kicker="08 / RECOGNITION"
        title="荣誉档案"
        description="记录竞赛、校园工作与成长经历中的每一份成果。"
        @add="$emit('add')"
      />

      <div class="honors-toolbar" data-reveal>
        <p>
          <strong>{{ honors.length }}</strong
          ><span>份荣誉记录</span>
        </p>
        <div class="honors-controls">
          <label class="honors-search">
            <Search :size="18" aria-hidden="true" />
            <input
              v-model="query"
              type="search"
              placeholder="搜索赛事、领域或年份"
              aria-label="搜索荣誉"
            />
          </label>
          <select v-model="level" aria-label="按奖项等级筛选">
            <option v-for="item in levels" :key="item">{{ item }}</option>
          </select>
        </div>
      </div>

      <p class="honors-count" aria-live="polite">
        显示 {{ filteredHonors.length }} 项
      </p>
      <div v-if="filteredHonors.length" class="honors-grid">
        <div
          v-for="honor in filteredHonors"
          :key="honor.id"
          class="honor-card-wrap"
        >
          <button
            class="honor-card glass-panel"
            data-interactive
            type="button"
            :aria-label="`查看${honor.title}证书原件`"
            @click="openHonor(honor, $event)"
          >
            <span class="honor-image">
              <img
                v-if="coverUrl(honor)"
                :src="coverUrl(honor)"
                :alt="`${honor.title}证书缩略图`"
                loading="lazy"
              />
              <Award
                v-if="!coverUrl(honor)"
                class="honor-placeholder"
                :size="50"
              /><span class="honor-open"
                ><Maximize2 :size="19" aria-hidden="true"
              /></span>
            </span>
            <span class="honor-meta"
              ><span>{{ honor.year }} · {{ honor.category }}</span
              ><strong>{{ honor.level }}</strong></span
            >
            <span class="honor-title">{{ honor.title }}</span>
            <span class="honor-subtitle">{{ honor.subtitle }}</span></button
          ><button
            v-if="manageMode"
            type="button"
            class="honor-edit add-button"
            :aria-label="`编辑${honor.title}`"
            @click="$emit('edit', honor)"
          >
            编辑荣誉
          </button>
        </div>
      </div>
      <div v-else class="honors-empty">
        <p>没有找到相关荣誉</p>
        <button
          type="button"
          @click="
            query = '';
            level = levels[0];
          "
        >
          清除筛选
        </button>
      </div>

      <div class="journey" data-reveal>
        <div class="journey-heading">
          <h3>成长轨迹</h3>
          <span>2022 - 2025</span>
        </div>
        <ol>
          <li v-for="item in milestones" :key="item.year">
            <span>{{ item.year }}</span>
            <strong>{{ item.title }}</strong>
            <p>{{ item.detail }}</p>
          </li>
        </ol>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <div
      v-if="activeHonor"
      class="honor-modal"
      role="dialog"
      aria-modal="true"
      :aria-label="`${activeHonor.title}证书原件`"
      @click.self="closeHonor"
    >
      <div ref="dialog" class="honor-dialog">
        <div class="honor-dialog-top">
          <div>
            <span>{{ activeHonor.year }} · {{ activeHonor.category }}</span>
            <h2>{{ activeHonor.title }}</h2>
          </div>
          <button
            ref="closeButton"
            type="button"
            class="honor-close"
            aria-label="关闭证书"
            title="关闭"
            @click="closeHonor"
          >
            <X :size="22" />
          </button>
        </div>
        <div class="honor-viewer">
          <img
            v-if="viewUrl(activeHonor)"
            :key="activeHonor.id"
            :src="viewUrl(activeHonor)"
            :alt="`${activeHonor.title}证书原件`"
          />
          <p v-if="!viewUrl(activeHonor)" class="honor-no-image">
            本条荣誉暂未添加证书图片。
          </p>
        </div>
        <div class="honor-dialog-bottom">
          <p>
            <strong>{{ activeHonor.level }}</strong
            ><span>{{ activeHonor.subtitle }}</span>
          </p>
          <div class="honor-dialog-actions">
            <span class="honor-position"
              >{{ activeIndex + 1 }} / {{ filteredHonors.length }}</span
            >
            <button
              type="button"
              aria-label="上一项荣誉"
              title="上一项"
              @click="move(-1)"
            >
              <ChevronLeft :size="21" />
            </button>
            <button
              type="button"
              aria-label="下一项荣誉"
              title="下一项"
              @click="move(1)"
            >
              <ChevronRight :size="21" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
