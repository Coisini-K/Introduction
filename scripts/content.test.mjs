import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { authenticate, publishEntry } from "../src/services/githubContent.js";
import { safeWebUrl, validateEntry } from "../src/data/editorSchema.js";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});
const response = (data, status = 200) => ({
  ok: status < 400,
  status,
  json: async () => data,
});
const course = {
  title: "工程基础",
  items: "操作系统\n计算机网络\n操作系统",
  detail: "系统化学习",
};
const snapshot = () => ({
  version: 1,
  courses: [
    { id: "existing", title: "现有内容", items: ["Java"], detail: "原始描述" },
  ],
  honors: [],
});
const file = (data) =>
  response({
    sha: "latest-sha",
    content: Buffer.from(JSON.stringify(data)).toString("base64"),
  });
const decoded = (body) =>
  JSON.parse(Buffer.from(JSON.parse(body).content, "base64").toString("utf8"));

test("only valid http(s) links and complete, deduplicated content are accepted", () => {
  assert.equal(safeWebUrl("javascript:alert(1)"), "");
  assert.equal(safeWebUrl("data:text/html,test"), "");
  assert.equal(safeWebUrl("https://example.com/"), "https://example.com/");
  assert.deepEqual(validateEntry("courses", course).items, [
    "操作系统",
    "计算机网络",
  ]);
  assert.throws(
    () => validateEntry("courses", { ...course, title: " " }),
    /请填写/,
  );
  assert.throws(
    () =>
      validateEntry("honors", {
        title: "奖项",
        year: "abc",
        level: "一等奖",
        category: "技术",
        subtitle: "赛事",
      }),
    /年份/,
  );
});

test("invalid credentials and read-only accounts cannot unlock the editor", async () => {
  globalThis.fetch = async () => response({}, 401);
  await assert.rejects(authenticate("invalid-key"), /无效或已过期/);
  let count = 0;
  globalThis.fetch = async () =>
    response(
      ++count === 1 ? { login: "viewer" } : { permissions: { push: false } },
    );
  await assert.rejects(authenticate("read-only-key"), /没有仓库写入权限/);
});

test("new entries merge into the latest content, preserve other changes and use its SHA", async () => {
  const latest = snapshot();
  latest.courses.push({ id: "concurrent", title: "其他设备新增" });
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    return options.method === "PUT"
      ? response({
          commit: {
            html_url: "https://github.com/Coisini-K/Introduction/commit/test",
          },
        })
      : file(latest);
  };
  const result = await publishEntry({
    token: "test-key",
    section: "courses",
    values: course,
    snapshot: snapshot(),
  });
  assert.equal(calls.length, 2);
  const write = calls[1];
  assert.equal(write.options.headers.Authorization, "Bearer test-key");
  assert.equal(JSON.parse(write.options.body).sha, "latest-sha");
  assert.equal(JSON.parse(write.options.body).branch, "main");
  const saved = decoded(write.options.body);
  assert.equal(saved.courses.length, 3);
  assert.equal(saved.courses[1].id, "concurrent");
  assert.deepEqual(saved.courses[2].items, ["操作系统", "计算机网络"]);
  assert.ok(saved.courses[2].id);
  assert.equal(result.data.courses.length, 3);
});

test("a concurrent modification to the edited item is rejected without any write", async () => {
  const original = snapshot().courses[0];
  let count = 0;
  globalThis.fetch = async () => {
    count++;
    const latest = snapshot();
    latest.courses[0].detail = "已经修改";
    return file(latest);
  };
  await assert.rejects(
    publishEntry({
      token: "test-key",
      section: "courses",
      values: course,
      original,
      snapshot: snapshot(),
    }),
    /刚被更新/,
  );
  assert.equal(count, 1);
});

test("blank image fields preserve existing certificate assets; replacements clear stale thumbnails", async () => {
  const original = {
    id: 1,
    title: "荣誉",
    year: 2025,
    level: "一等奖",
    category: "技术",
    subtitle: "赛事",
    file: "files/original.pdf",
    cover: "covers/original.jpg",
    view: "files/render.png",
  };
  const values = { ...original, year: "2025", file: "" };
  const data = { version: 1, honors: [original] };
  let saved;
  globalThis.fetch = async (url, options) => {
    if (options.method !== "PUT") return file(data);
    saved = decoded(options.body);
    return response({ commit: { html_url: "https://example.com/commit" } });
  };
  await publishEntry({
    token: "test-key",
    section: "honors",
    values,
    original,
    snapshot: data,
  });
  assert.equal(saved.honors[0].file, original.file);
  assert.equal(saved.honors[0].cover, original.cover);
  await publishEntry({
    token: "test-key",
    section: "honors",
    values: { ...values, file: "https://example.com/new.jpg" },
    original,
    snapshot: data,
  });
  assert.equal(saved.honors[0].file, "https://example.com/new.jpg");
  assert.equal(saved.honors[0].cover, undefined);
  assert.equal(saved.honors[0].view, undefined);
});

test("a SHA conflict is surfaced without retrying an unsafe overwrite", async () => {
  let writes = 0;
  globalThis.fetch = async (url, options) =>
    options.method === "PUT" ? (writes++, response({}, 409)) : file(snapshot());
  await assert.rejects(
    publishEntry({
      token: "test-key",
      section: "courses",
      values: course,
      snapshot: snapshot(),
    }),
    /仓库内容已更新/,
  );
  assert.equal(writes, 1);
});

test("network failures are actionable and never expose the credential", async () => {
  globalThis.fetch = async () => {
    throw new Error("test-key");
  };
  await assert.rejects(
    authenticate("test-key"),
    (error) =>
      error.message.includes("检查网络") && !error.message.includes("test-key"),
  );
});
