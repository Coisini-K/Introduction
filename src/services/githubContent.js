import { editorSchema, validateEntry } from "../data/editorSchema.js";

export const repository = "Coisini-K/Introduction";
export const branch = "main";
export const contentPath = "src/data/content.json";
const apiBase = `https://api.github.com/repos/${repository}`;

async function request(url, token, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...options.headers,
      },
      signal: AbortSignal.timeout(25000),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    });
  } catch {
    throw new Error("无法连接 GitHub，请检查网络后重试。");
  }
  if (!response.ok) {
    if (response.status === 401)
      throw new Error("管理密钥无效或已过期，请重新输入。");
    if (response.status === 403)
      throw new Error(
        "当前密钥无写入权限或请求受限，请确认仓库的 Contents 读写权限。",
      );
    if (response.status === 404)
      throw new Error("无法读取仓库内容，请确认密钥已授权 Introduction 仓库。");
    if ([409, 422].includes(response.status))
      throw new Error(
        "仓库内容已更新或分支限制了提交。请重新打开编辑器，检查后重试。",
      );
    throw new Error(
      `GitHub 暂时无法完成操作（${response.status}），请稍后重试。`,
    );
  }
  return response.json();
}

export async function authenticate(token) {
  if (!token.trim()) throw new Error("请输入管理密钥。");
  const user = await request("https://api.github.com/user", token);
  const repo = await request(apiBase, token);
  if (!repo.permissions?.push)
    throw new Error("此账号没有仓库写入权限，无法修改内容。");
  return user.login;
}

function decodeContent(value) {
  return JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(value.replace(/\s/g, "")), (x) => x.charCodeAt(0)),
    ),
  );
}

function encodeContent(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value, null, 2) + "\n");
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export async function readContent(token) {
  const file = await request(
    `${apiBase}/contents/${contentPath}?ref=${branch}`,
    token,
  );
  if (!file.sha || typeof file.content !== "string")
    throw new Error("内容文件无法读取，请稍后重试。");
  const data = decodeContent(file.content);
  if (data.version !== 1) throw new Error("内容格式已升级，请刷新网页后重试。");
  return { data, sha: file.sha };
}

export async function publishEntry({
  token,
  section,
  values,
  original,
  snapshot,
}) {
  const schema = editorSchema[section];
  const entry = validateEntry(section, values);
  if (section === "honors" && original && !entry.file) delete entry.file;
  // Always merge into the newest file; the SHA prevents overwriting concurrent commits.
  const { data, sha } = await readContent(token);
  if (schema.singleton) {
    if (JSON.stringify(data[section]) !== JSON.stringify(snapshot[section]))
      throw new Error("这条内容刚被更新，请重新打开编辑器后再修改。");
    data[section] = entry;
  } else {
    if (!Array.isArray(data[section]))
      throw new Error("内容模块格式异常，请刷新后重试。");
    if (original) {
      const index = data[section].findIndex((item) => item.id === original.id);
      if (
        index < 0 ||
        JSON.stringify(data[section][index]) !== JSON.stringify(original)
      )
        throw new Error("这条内容刚被更新，请重新打开编辑器后再修改。");
      data[section][index] = { ...data[section][index], ...entry };
      if (section === "honors" && entry.file && entry.file !== original.file) {
        delete data[section][index].cover;
        delete data[section][index].view;
      }
    } else data[section].push({ id: crypto.randomUUID(), ...entry });
  }
  const result = await request(`${apiBase}/contents/${contentPath}`, token, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `content: ${original || schema.singleton ? "update" : "add"} ${section}`,
      content: encodeContent(data),
      sha,
      branch,
    }),
  });
  return { data, commitUrl: result.commit.html_url };
}
