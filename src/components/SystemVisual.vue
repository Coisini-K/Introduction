<script setup>
const points = Array.from({ length: 17 }, (_, i) => {
  const angle = i * Math.PI * (3 - Math.sqrt(5)),
    radius = 40 + Math.sqrt(i / 16) * 140;
  return {
    x: 220 + Math.cos(angle) * radius,
    y: 220 + Math.sin(angle) * radius * 0.94,
    r: i % 3 === 0 ? 10 : 7,
  };
});
const edges = points.flatMap((a, i) =>
  points
    .slice(i + 1)
    .map((b, j) => ({ a, b, key: `${i}-${j}` }))
    .filter(({ a, b }) => Math.hypot(a.x - b.x, a.y - b.y) < 145),
);
</script>
<template>
  <div class="system-visual" aria-hidden="true">
    <span class="floating-code code-one"
      >const agent = createAgent({<br />&nbsp; tools: [search, plan,
      execute],<br />&nbsp; memory: context<br />})</span
    >
    <svg viewBox="0 0 440 440" fill="none">
      <defs>
        <radialGradient id="orb">
          <stop stop-color="#e7faff" />
          <stop offset=".45" stop-color="#94c9ed" />
          <stop offset="1" stop-color="#548bc8" />
        </radialGradient>
        <radialGradient id="core">
          <stop stop-color="#bcdff8" />
          <stop offset=".65" stop-color="#77b4e9" />
          <stop offset="1" stop-color="#d6e8ff" />
        </radialGradient>
        <filter id="orb-shadow" x="-60%" y="-60%" width="220%" height="220%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="4"
            flood-color="#6b8dbb"
            flood-opacity=".24"
          />
        </filter>
      </defs>
      <circle cx="220" cy="220" r="174" stroke="#b0c8e4" stroke-opacity=".5" />
      <ellipse
        cx="220"
        cy="220"
        rx="100"
        ry="174"
        stroke="#b0c8e4"
        stroke-opacity=".4"
        transform="rotate(32 220 220)"
      />
      <path
        v-for="edge in edges"
        :key="edge.key"
        :d="`M${edge.a.x},${edge.a.y} L${edge.b.x},${edge.b.y}`"
        stroke="#83acd8"
        stroke-width="1.3"
        stroke-opacity=".65"
      />
      <circle
        cx="220"
        cy="220"
        r="62"
        fill="url(#core)"
        stroke="#f3fcff"
        stroke-width="2"
        filter="url(#orb-shadow)"
      />
      <text
        x="220"
        y="237"
        text-anchor="middle"
        fill="white"
        font-size="49"
        font-weight="700"
        font-family="system-ui"
      >
        AI
      </text>
      <circle
        v-for="(point, i) in points"
        :key="i"
        :cx="point.x"
        :cy="point.y"
        :r="point.r"
        fill="url(#orb)"
        stroke="#f0fbff"
        stroke-width="1.5"
        filter="url(#orb-shadow)"
      />
    </svg>
    <span class="floating-code code-two"
      >retrieve → reason → act<br />status: 'building'</span
    >
    <span class="orb-caption">CONNECT KNOWLEDGE. BUILD SYSTEMS.</span>
  </div>
</template>
