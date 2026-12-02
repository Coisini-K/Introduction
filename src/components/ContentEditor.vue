<script setup>
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from "vue";
import {
  ArrowRight,
  Check,
  ExternalLink,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  X,
} from "@lucide/vue";
import { editorSchema, validateEntry } from "../data/editorSchema";
import {
  authenticate,
  publishEntry,
  readContent,
} from "../services/githubContent";

const props = defineProps({ request: Object });
const emit = defineEmits(["close", "published"]);
const schema = computed(() => editorSchema[props.request?.section]);
const step = ref("auth");
const credential = ref("");
const account = ref("");
const error = ref("");
const busy = ref(false);
const form = reactive({});
const panel = ref(null);
const firstInput = ref(null);
const snapshot = ref(null);
const original = ref(null);
const commitUrl = ref("");
let returnFocus;
let previousOverflow;

function clearSecret() {
  credential.value = "";
}
function close() {
  if (!busy.value) emit("close");
}
function onKeydown(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    close();
  }
  if (event.key !== "Tab") return;
  const items = [
    ...panel.value.querySelectorAll(
      "button:not(:disabled), input, textarea, a[href]",
    ),
  ].filter((x) => x.getClientRects().length);
  if (!items.length) {
    event.preventDefault();
    return;
  }
  const first = items[0],
    last = items.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

watch(
  () => props.request,
  async (request) => {
    if (!request) return;
    returnFocus = document.activeElement;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeydown);
    await nextTick();
    firstInput.value?.focus();
  },
  { immediate: true },
);

async function unlock() {
  busy.value = true;
  error.value = "";
  try {
    credential.value = credential.value.trim();
    account.value = await authenticate(credential.value);
    snapshot.value = (await readContent(credential.value)).data;
    const section = props.request.section;
    original.value = schema.value.singleton
      ? snapshot.value[section]
      : snapshot.value[section].find((x) => x.id === props.request.item?.id) ||
        null;
    if (props.request.item && !original.value)
      throw new Error("该条目已发生变化，请刷新页面后再编辑。");
    for (const field of schema.value.fields) {
      const value = original.value?.[field.key] ?? "";
      form[field.key] = Array.isArray(value) ? value.join("\n") : String(value);
      // Existing archive assets are kept by the publisher unless replaced with an HTTPS image.
      if (
        field.key === "file" &&
        value &&
        !String(value).startsWith("https://")
      )
        form[field.key] = "";
    }
    step.value = "edit";
    busy.value = false;
    await nextTick();
    panel.value.querySelector("input, textarea")?.focus();
  } catch (e) {
    error.value = e.message;
    clearSecret();
  } finally {
    busy.value = false;
  }
}

async function publish() {
  error.value = "";
  try {
    validateEntry(props.request.section, form);
  } catch (e) {
    error.value = e.message;
    return;
  }
  busy.value = true;
  try {
    const values = { ...form };
    const result = await publishEntry({
      token: credential.value,
      section: props.request.section,
      values,
      original: original.value,
      snapshot: snapshot.value,
    });
    emit("published", result.data);
    commitUrl.value = result.commitUrl;
    clearSecret();
    step.value = "done";
    await nextTick();
    panel.value.querySelector("[data-done]")?.focus();
  } catch (e) {
    error.value = e.message;
  } finally {
    busy.value = false;
  }
}

onBeforeUnmount(() => {
  clearSecret();
  document.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = previousOverflow ?? "";
  returnFocus?.focus();
});
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop editor-backdrop" @click.self="close">
      <section
        ref="panel"
        class="editor-panel glass-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        :aria-busy="busy"
      >
        <button
          class="modal-close"
          type="button"
          aria-label="关闭内容管理"
          :disabled="busy"
          @click="close"
        >
          <X :size="21" />
        </button>
        <template v-if="step === 'auth'">
          <span class="dialog-icon"><LockKeyhole :size="25" /></span>
          <p class="section-kicker">OWNER ACCESS</p>
          <h2 id="editor-title">验证管理员身份</h2>
          <p class="dialog-intro">
            {{ request.item || schema.singleton ? "编辑" : "新增" }}「{{
              schema.label
            }}」前，请输入你的管理密钥。
          </p>
          <form @submit.prevent="unlock">
            <label class="form-field"
              ><span>管理密钥</span
              ><input
                ref="firstInput"
                v-model="credential"
                type="password"
                autocomplete="off"
                spellcheck="false"
                placeholder="输入 GitHub 仓库管理密钥"
                required
                :disabled="busy"
            /></label>
            <p class="field-help">
              <KeyRound :size="14" />密钥仅用于本次验证与保存，关闭后即清除。
            </p>
            <p v-if="error" class="form-error" role="alert">{{ error }}</p>
            <button
              class="primary-button full-button"
              type="submit"
              :disabled="busy"
            >
              <LoaderCircle v-if="busy" class="spin" :size="17" />{{
                busy ? "正在验证…" : "验证并继续"
              }}<ArrowRight v-if="!busy" :size="17" />
            </button>
          </form>
          <details class="access-help">
            <summary>首次使用，如何获取管理密钥？</summary>
            <p>
              在 GitHub 创建 Fine-grained personal access token，仅授权
              Coisini-K/Introduction 仓库，并将 Contents 设置为 Read and
              write。你需拥有该仓库的写入权限。
            </p>
            <a
              href="https://github.com/settings/personal-access-tokens/new"
              target="_blank"
              rel="noreferrer"
              >前往 GitHub 创建密钥 <ExternalLink :size="13"
            /></a>
            <p>普通访客没有密钥，无法保存或发布修改。</p>
          </details>
        </template>
        <template v-else-if="step === 'edit'">
          <p class="section-kicker">CONTENT EDITOR · {{ account }}</p>
          <h2 id="editor-title">
            {{ original ? "编辑" : "新增" }}{{ schema.label }}
          </h2>
          <p class="dialog-intro">
            保存后将同步至网站，发布通常需要约 1–3 分钟。
          </p>
          <form @submit.prevent="publish">
            <div class="editor-fields">
              <label
                v-for="field in schema.fields"
                :key="field.key"
                class="form-field"
                ><span
                  >{{ field.label
                  }}<small v-if="field.required"> *</small></span
                ><textarea
                  v-if="['textarea', 'list'].includes(field.type)"
                  v-model="form[field.key]"
                  :rows="field.type === 'list' ? 4 : 3"
                  :required="field.required"
                  maxlength="6000"
                  :disabled="busy"
                ></textarea
                ><input
                  v-else
                  v-model="form[field.key]"
                  :type="
                    ['url', 'email'].includes(field.type) ? field.type : 'text'
                  "
                  :required="field.required"
                  maxlength="6000"
                  :disabled="busy"
                /><small
                  v-if="field.key === 'file' && original?.file"
                  class="field-help"
                  >留空保留现有证书图片。</small
                ></label
              >
            </div>
            <p v-if="error" class="form-error" role="alert">{{ error }}</p>
            <div class="editor-footer">
              <span><LockKeyhole :size="13" />已通过身份验证</span
              ><button class="primary-button" type="submit" :disabled="busy">
                <LoaderCircle v-if="busy" class="spin" :size="17" />{{
                  busy ? "正在保存…" : "保存并发布"
                }}
              </button>
            </div>
          </form>
        </template>
        <template v-else>
          <span class="dialog-icon success-icon"><Check :size="28" /></span>
          <p class="section-kicker">SAVED TO GITHUB</p>
          <h2 id="editor-title">内容已保存</h2>
          <p class="dialog-intro">
            本页已更新。网站正在自动发布，其他访客将在发布完成后看到新内容。
          </p>
          <a
            class="text-link"
            :href="commitUrl"
            target="_blank"
            rel="noreferrer"
            >查看本次保存记录 <ExternalLink :size="15" /></a
          ><button
            class="primary-button full-button"
            type="button"
            data-done
            @click="close"
          >
            完成
          </button>
        </template>
      </section>
    </div>
  </Teleport>
</template>
