<script setup>
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  CheckCheck,
  ChevronRight,
  Code2,
  ExternalLink,
  GitBranch,
  GraduationCap,
  HeartHandshake,
  Layers3,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  Pencil,
  Phone,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Workflow,
  X,
} from "@lucide/vue";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import profileImage from "./assets/profile.png";
import HonorArchive from "./components/HonorArchive.vue";
import SectionHeading from "./components/SectionHeading.vue";
import ContentEditor from "./components/ContentEditor.vue";
import SystemVisual from "./components/SystemVisual.vue";
import { resumeContent as content } from "./composables/useResumeContent";
import { useInteractiveSurfaces } from "./composables/useInteractiveSurfaces";
import { safeWebUrl } from "./data/editorSchema";
useInteractiveSurfaces();
const menuOpen = ref(false),
  scrolled = ref(false),
  activeSection = ref("#top"),
  manageMode = ref(false);
const editorRequest = ref(null),
  activeProject = ref(null),
  projectDialog = ref(null);
const resumeUrl = `${import.meta.env.BASE_URL}黄钶卿-个人简历.pdf`;
const illustrationUrl = `${import.meta.env.BASE_URL}images/ai-studio.webp`;
const navItems = [
  { label: "首页", href: "#top" },
  { label: "项目", href: "#projects" },
  { label: "AI 工程", href: "#ai" },
  { label: "技能", href: "#skills" },
  { label: "主修", href: "#courses" },
  { label: "校园", href: "#campus" },
  { label: "经历", href: "#education" },
  { label: "荣誉", href: "#awards" },
];
const courseCount = computed(
  () => new Set(content.value.courses.flatMap((x) => x.items)).size,
);
const icons = [Sparkles, Code2, ShieldCheck];
const workIcons = [Sparkles, Layers3, Code2, UsersRound];
function edit(section, item) {
  editorRequest.value = { section, item };
}
function published(value) {
  content.value = value;
}
function updateScroll() {
  scrolled.value = window.scrollY > 40;
  let current = "#top";
  for (const item of navItems.slice(1))
    if (
      document.getElementById(item.href.slice(1))?.getBoundingClientRect()
        .top <= 150
    )
      current = item.href;
  activeSection.value = current;
}
watch(activeProject, async (project) => {
  if (project) {
    await nextTick();
    projectDialog.value?.showModal();
  }
});
function closeProject() {
  projectDialog.value?.close();
  activeProject.value = null;
}
onMounted(() => {
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();
  if (location.hash)
    nextTick(() =>
      document.getElementById(location.hash.slice(1))?.scrollIntoView(),
    );
});
onUnmounted(() => window.removeEventListener("scroll", updateScroll));
</script>

<template>
  <div class="site-atmosphere" aria-hidden="true">
    <div class="atmosphere-grid"></div>
    <div class="atmosphere-network"></div>
  </div>
  <header class="site-header" :class="{ 'is-scrolled': scrolled }">
    <a class="wordmark" href="#top" aria-label="黄钶卿，返回首页"
      >HKQ<span></span
    ></a>
    <nav class="desktop-nav" aria-label="主要导航">
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        :aria-current="activeSection === item.href ? 'location' : undefined"
        >{{ item.label }}</a
      >
    </nav>
    <a class="header-action" :href="resumeUrl" target="_blank" rel="noreferrer"
      >查看简历<ArrowUpRight :size="16"
    /></a>
    <button
      class="menu-button"
      type="button"
      aria-label="切换导航菜单"
      :aria-expanded="menuOpen"
      aria-controls="mobile-menu"
      @click="menuOpen = !menuOpen"
    >
      <X v-if="menuOpen" :size="21" /><Menu v-else :size="21" />
    </button>
    <nav
      v-if="menuOpen"
      id="mobile-menu"
      class="mobile-nav glass-panel"
      aria-label="移动端导航"
    >
      <a
        v-for="item in navItems"
        :key="item.href"
        :href="item.href"
        @click="menuOpen = false"
        >{{ item.label }}</a
      ><a :href="resumeUrl" target="_blank" rel="noreferrer">查看简历</a>
    </nav>
  </header>
  <main id="top">
    <section class="hero section" aria-labelledby="intro-title">
      <div class="hero-main">
        <div class="hero-copy">
          <p class="eyebrow">
            <span></span> SOFTWARE ENGINEERING / CLASS OF 2027
          </p>
          <div class="hero-name-row">
            <span class="hero-name">{{ content.profile.name }}</span
            ><button
              v-if="manageMode"
              type="button"
              class="edit-button"
              aria-label="编辑个人信息"
              @click="edit('profile')"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <h1 id="intro-title">
            {{ content.profile.role.split("AI")[0]
            }}<span v-if="content.profile.role.includes('AI')"
              >AI{{
                content.profile.role.split("AI").slice(1).join("AI")
              }}</span
            >
          </h1>
          <p class="hero-tagline">{{ content.profile.tagline }}</p>
          <p class="hero-summary">{{ content.profile.summary }}</p>
          <div class="identity-tags">
            <span
              v-for="identity in content.profile.identities"
              :key="identity"
              >{{ identity }}</span
            >
          </div>
          <div class="hero-actions">
            <a class="primary-button" href="#projects"
              >探索我的项目<ArrowUpRight :size="17" /></a
            ><a
              class="secondary-button"
              :href="`mailto:${content.profile.email}`"
              ><Mail :size="16" />联系我</a
            ><a
              class="github-link"
              href="https://github.com/Coisini-K"
              target="_blank"
              rel="noreferrer"
              aria-label="访问 GitHub"
              ><GitBranch :size="21"
            /></a>
          </div>
        </div>
        <div class="hero-art">
          <img
            :src="illustrationUrl"
            alt="蓝色玻璃界面中的 AI 智能体与流程编排概念插画"
            width="875"
            height="655"
            fetchpriority="high"
          />
          <div class="art-label glass-panel">
            <span class="status-dot"></span> 从想法，到可用的系统
            <ArrowUpRight :size="15" />
          </div>
        </div>
      </div>
      <div class="hero-card-toolbar">
        <span>把技术能力，带进真实场景</span
        ><button
          class="add-button"
          type="button"
          aria-label="新增首页能力"
          @click="edit('focusCards')"
        >
          <span>+</span>新增
        </button>
      </div>
      <div class="focus-grid">
        <article
          v-for="(card, index) in content.focusCards"
          :key="card.id"
          class="focus-card glass-panel"
          data-interactive
        >
          <div class="card-title">
            <component :is="icons[index % 3]" :size="24" />
            <h2>{{ card.title }}</h2>
            <button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${card.title}`"
              @click="edit('focusCards', card)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <p>{{ card.detail }}</p>
        </article>
      </div>
      <a class="scroll-hint" href="#projects"
        >向下探索 <ArrowDown :size="14"
      /></a>
    </section>
    <section id="projects" class="section" aria-labelledby="projects-title">
      <SectionHeading
        id="projects-title"
        kicker="01 / SELECTED WORK"
        title="项目经验"
        description="从智能体系统，到前后端产品落地。"
        @add="edit('projects')"
      />
      <div class="project-grid">
        <article
          v-for="(project, index) in content.projects"
          :key="project.id"
          class="project-card glass-panel"
          data-interactive
        >
          <div class="project-card-top">
            <span class="project-number"
              >PROJECT / {{ String(index + 1).padStart(2, "0") }}</span
            ><button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${project.name}`"
              @click="edit('projects', project)"
            >
              <Pencil :size="15" /></button
            ><ArrowUpRight v-else :size="20" />
          </div>
          <div
            class="project-mini-visual"
            :class="`project-visual-${index % 3}`"
            aria-hidden="true"
          >
            <Workflow v-if="index % 3 === 0" :size="50" /><MapPin
              v-else-if="index % 3 === 1"
              :size="50"
            /><ShieldCheck v-else :size="50" /><span
              v-for="n in 5"
              :key="n"
              :style="{ '--n': n }"
            ></span>
          </div>
          <p class="project-period">{{ project.period }}</p>
          <h3>{{ project.name }}</h3>
          <p class="project-subtitle">{{ project.subtitle }}</p>
          <div class="tag-list">
            <span v-for="tag in project.stack.slice(0, 4)" :key="tag">{{
              tag
            }}</span>
          </div>
          <button
            class="project-detail-button"
            type="button"
            :aria-label="`查看${project.name}项目详情`"
            @click="activeProject = project"
          >
            探索项目<ArrowRight :size="16" />
          </button>
        </article>
      </div>
    </section>
    <section id="ai" class="section" aria-labelledby="ai-title">
      <SectionHeading
        id="ai-title"
        kicker="02 / AI ENGINEERING"
        title="AI 工程"
        description="智能体搭建、检索增强、流程编排与系统交付。"
        @add="edit('aiCapabilities')"
      />
      <div class="ai-layout">
        <div class="ai-list">
          <article
            v-for="(item, index) in content.aiCapabilities"
            :key="item.id"
            class="ai-card glass-panel"
            data-interactive
          >
            <span class="icon-tile"
              ><component
                :is="[UsersRound, BookOpen, Workflow, CheckCheck][index % 4]"
                :size="23"
            /></span>
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.detail }}</p>
              <div class="mini-tags">
                <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
              </div>
            </div>
            <button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${item.title}`"
              @click="edit('aiCapabilities', item)"
            >
              <Pencil :size="14" />
            </button>
          </article>
        </div>
        <SystemVisual />
      </div>
    </section>
    <section id="skills" class="section" aria-labelledby="skills-title">
      <SectionHeading
        id="skills-title"
        kicker="03 / CAPABILITIES"
        title="专业技能"
        description="连接前后端、AI 应用与工程实践的技术积累。"
        @add="edit('skillGroups')"
      />
      <div class="skills-grid">
        <article
          v-for="(group, index) in content.skillGroups"
          :key="group.id"
          class="skill-card glass-panel"
          data-interactive
        >
          <div class="card-title">
            <span class="card-index">{{
              String(index + 1).padStart(2, "0")
            }}</span>
            <h3>{{ group.title }}</h3>
            <button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${group.title}`"
              @click="edit('skillGroups', group)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <div class="skill-divider"></div>
          <ul>
            <li v-for="item in group.items" :key="item">
              <Check :size="14" />{{ item }}
            </li>
          </ul>
        </article>
      </div>
    </section>
    <section id="courses" class="section" aria-labelledby="courses-title">
      <SectionHeading
        id="courses-title"
        kicker="04 / ACADEMIC FOUNDATION"
        title="主修课程"
        description="从计算机基础，到软件产品的完整开发流程。"
        @add="edit('courses')"
      />
      <div class="courses-intro">
        <BookOpen :size="19" /><span>{{ courseCount }} 门主修课程</span
        ><span class="separator">/</span><span>软件工程 · 计算机应用技术</span>
      </div>
      <div class="course-grid">
        <article
          v-for="(group, index) in content.courses"
          :key="group.id"
          class="course-card glass-panel"
          data-interactive
        >
          <div class="course-top">
            <span class="icon-tile"
              ><component
                :is="[Code2, Layers3, GraduationCap, Workflow][index % 4]"
                :size="22" /></span
            ><span class="card-index">{{
              String(index + 1).padStart(2, "0")
            }}</span
            ><button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${group.title}`"
              @click="edit('courses', group)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <h3>{{ group.title }}</h3>
          <p>{{ group.detail }}</p>
          <div class="tag-list course-tags">
            <span v-for="course in group.items" :key="course">{{
              course
            }}</span>
          </div>
        </article>
      </div>
    </section>
    <section id="campus" class="section" aria-labelledby="campus-title">
      <SectionHeading
        id="campus-title"
        kicker="05 / CAMPUS & COMMUNITY"
        title="校园经历"
        description="以专业参与实践，以责任回应集体。"
        @add="edit('campus')"
      />
      <div class="campus-banner glass-panel">
        <div>
          <HeartHandshake :size="30" /><span
            >在学习之外，持续参与，认真担当。</span
          >
        </div>
        <p>
          <strong>250<span>+</span></strong> 小时志愿服务
        </p>
      </div>
      <div class="campus-grid">
        <article
          v-for="(item, index) in content.campus"
          :key="item.id"
          class="campus-card glass-panel"
          data-interactive
        >
          <div class="campus-meta">
            <span>{{ item.period }}</span
            ><span>{{ String(index + 1).padStart(2, "0") }}</span>
          </div>
          <div class="card-title">
            <h3>{{ item.title }}</h3>
            <button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${item.title}`"
              @click="edit('campus', item)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <p class="campus-role">{{ item.role }}</p>
          <p>{{ item.detail }}</p>
          <div class="mini-tags">
            <span v-for="tag in item.tags" :key="tag">{{ tag }}</span>
          </div>
        </article>
      </div>
    </section>
    <section id="education" class="section" aria-labelledby="education-title">
      <SectionHeading
        id="education-title"
        kicker="06 / EDUCATION & SERVICE"
        title="教育与服役经历"
        description="从服役历练，到软件工程学习与项目实践。"
        @add="edit('education')"
      />
      <div class="education-timeline">
        <article
          v-for="item in content.education"
          :key="item.id"
          class="education-item glass-panel"
        >
          <span class="timeline-dot"></span>
          <div class="education-meta">
            <span class="icon-tile"
              ><ShieldCheck
                v-if="item.level.includes('服役')"
                :size="22" /><GraduationCap v-else :size="22"
            /></span>
            <p>
              {{ item.period }}<strong>{{ item.school }}</strong>
            </p>
            <span class="education-level">{{ item.level }}</span
            ><button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${item.school}${item.level}`"
              @click="edit('education', item)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <ul>
            <li v-for="detail in item.details" :key="detail">{{ detail }}</li>
          </ul>
        </article>
      </div>
    </section>
    <section id="experience" class="section" aria-labelledby="experience-title">
      <SectionHeading
        id="experience-title"
        kicker="07 / PROFESSIONAL EXPERIENCE"
        title="工作经历"
        description="AI 应用落地、全栈开发与业务系统交付。"
        @add="edit('experience')"
      />
      <div class="work-company">
        <BriefcaseBusiness :size="21" /><strong>{{
          content.experienceMeta.company
        }}</strong
        ><span>{{ content.experienceMeta.period }}</span
        ><span class="role-pill">{{ content.experienceMeta.role }}</span
        ><button
          v-if="manageMode"
          class="edit-button"
          type="button"
          aria-label="编辑工作单位"
          @click="edit('experienceMeta')"
        >
          <Pencil :size="14" />
        </button>
      </div>
      <div class="work-grid">
        <article
          v-for="(item, index) in content.experience"
          :key="item.id"
          class="work-card glass-panel"
          data-interactive
        >
          <component :is="workIcons[index % 4]" class="work-icon" :size="29" />
          <div class="card-title">
            <h3>{{ item.title }}</h3>
            <button
              v-if="manageMode"
              class="edit-button"
              type="button"
              :aria-label="`编辑${item.title}`"
              @click="edit('experience', item)"
            >
              <Pencil :size="14" />
            </button>
          </div>
          <p>{{ item.detail }}</p>
          <span class="work-bottom"
            ><Check :size="15" />把开发能力转化为业务价值</span
          >
        </article>
      </div>
    </section>
    <HonorArchive
      :honors="content.honors"
      :manage-mode="manageMode"
      @add="edit('honors')"
      @edit="(item) => edit('honors', item)"
    />
    <section id="about" class="section" aria-labelledby="about-title">
      <SectionHeading
        id="about-title"
        kicker="09 / A LITTLE MORE ABOUT ME"
        title="自我评价"
        description="技术学习力、统筹能力与责任服务意识。"
        @add="edit('aboutPoints')"
      />
      <div class="about-layout">
        <div class="about-grid">
          <article
            v-for="item in content.aboutPoints"
            :key="item.id"
            class="about-card glass-panel"
          >
            <div class="card-title">
              <ShieldCheck :size="25" />
              <h3>{{ item.title }}</h3>
              <button
                v-if="manageMode"
                class="edit-button"
                type="button"
                :aria-label="`编辑${item.title}`"
                @click="edit('aboutPoints', item)"
              >
                <Pencil :size="14" />
              </button>
            </div>
            <p>{{ item.detail }}</p>
          </article>
        </div>
        <aside class="contact-card glass-panel">
          <p class="section-kicker">LET’S CONNECT</p>
          <h3>保持联系</h3>
          <a class="primary-button" :href="`mailto:${content.profile.email}`"
            >发送邮件<ArrowUpRight :size="17"
          /></a>
          <div class="contact-person">
            <img
              :src="profileImage"
              :alt="`${content.profile.name}个人照片`"
              width="50"
              height="60"
              loading="lazy"
            />
            <div>
              <strong>{{ content.profile.name }}</strong
              ><span>{{ content.profile.role }}</span>
            </div>
          </div>
          <a :href="`mailto:${content.profile.email}`">{{
            content.profile.email
          }}</a
          ><a :href="`tel:${content.profile.phone}`"
            ><Phone :size="14" />{{ content.profile.phone }}</a
          ><span class="contact-location"
            ><MapPin :size="14" />{{ content.profile.location }}</span
          >
        </aside>
      </div>
    </section>
  </main>
  <footer class="site-footer">
    <div>
      <a href="#top" class="footer-name"
        >{{ content.profile.name }}<span> / </span> Portfolio</a
      >
      <p>持续学习，持续构建。</p>
    </div>
    <div class="footer-links">
      <a :href="resumeUrl" target="_blank" rel="noreferrer"
        >查看简历<ArrowUpRight :size="14" /></a
      ><button
        type="button"
        :aria-pressed="manageMode"
        @click="manageMode = !manageMode"
      >
        <LockKeyhole :size="13" />{{ manageMode ? "退出编辑视图" : "内容管理" }}
      </button>
    </div>
  </footer>
  <a
    v-show="scrolled"
    href="#top"
    class="back-to-top glass-panel"
    aria-label="返回顶部"
    ><ArrowUp :size="18"
  /></a>
  <ContentEditor
    v-if="editorRequest"
    :key="`${editorRequest.section}-${editorRequest.item?.id || 'new'}`"
    :request="editorRequest"
    @close="editorRequest = null"
    @published="published"
  />
  <dialog
    ref="projectDialog"
    class="project-dialog glass-panel"
    aria-labelledby="project-detail-title"
    @cancel.prevent="closeProject"
    @click="
      (event) => {
        if (event.target === projectDialog) closeProject();
      }
    "
  >
    <template v-if="activeProject"
      ><button
        class="modal-close"
        type="button"
        aria-label="关闭项目详情"
        @click="closeProject"
      >
        <X :size="23" />
      </button>
      <p class="section-kicker">PROJECT DEEP DIVE</p>
      <h2 id="project-detail-title">{{ activeProject.name }}</h2>
      <p class="detail-subtitle">{{ activeProject.subtitle }}</p>
      <p class="project-period">{{ activeProject.period }}</p>
      <div class="project-flow glass-panel">
        <template
          v-for="(step, index) in activeProject.name.includes('SupplyMind')
            ? [
                '需求输入',
                'Agent 协作',
                '工具 / 知识检索',
                '任务执行',
                '结果输出',
              ]
            : activeProject.name.includes('交通')
              ? ['应急任务', '派单建议', '路径规划', '人工复核', '调度反馈']
              : ['图像采集', '缺陷检测', '质量判级', '知识检索', '诊断归档']"
          :key="step"
          ><span :class="{ 'flow-active': index === 2 }">{{ step }}</span
          ><ChevronRight v-if="index < 4" :size="15"
        /></template>
      </div>
      <p class="detail-description">{{ activeProject.description }}</p>
      <ul class="detail-highlights">
        <li v-for="highlight in activeProject.highlights" :key="highlight">
          <Check :size="16" />{{ highlight }}
        </li>
      </ul>
      <div class="tag-list">
        <span v-for="tag in activeProject.stack" :key="tag">{{ tag }}</span>
      </div>
      <a
        v-if="safeWebUrl(activeProject.url)"
        class="primary-button detail-link"
        :href="safeWebUrl(activeProject.url)"
        target="_blank"
        rel="noreferrer"
        >访问项目<ExternalLink :size="16" /></a
    ></template>
  </dialog>
</template>
