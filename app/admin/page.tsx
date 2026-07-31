"use client";

import {
  ArrowLeft,
  Database,
  FileUp,
  Inbox,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { seedContent } from "../../lib/seed-data";
import {
  getAllContent,
  getAuditLogs,
  getConsultations,
  getCurrentAdminProfile,
  isBackendConfigured,
  isCurrentUserAdmin,
  removeContent,
  saveContent,
  setConsultationStatus,
  supabase,
  uploadSiteFile,
} from "../../lib/supabase";
import type {
  AdminProfile,
  AuditLog,
  Consultation,
  ContentDraft,
  ContentItem,
  ContentType,
} from "../../lib/types";
import "./admin.css";

const typeLabels: Record<ContentType, string> = {
  news: "新闻动态",
  regulation: "法律法规",
  report: "研究报告",
  device: "设备产品",
};

const emptyDraft: ContentDraft = {
  type: "news",
  slug: null,
  title: "",
  summary: "",
  content: "",
  category: "",
  status: "",
  price: "",
  image_url: "",
  file_url: "",
  source_url: "",
  keywords: [],
  published_at: new Date().toISOString().slice(0, 10),
  sort_order: 100,
  is_published: false,
  review_status: "draft",
};

const roleLabels = {
  editor: "内容编辑",
  reviewer: "审核管理员",
  super_admin: "超级管理员",
} as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [loginError, setLoginError] = useState("");

  const checkUser = useCallback(async () => {
    if (!supabase) {
      setChecking(false);
      return;
    }
    const { data } = await supabase.auth.getSession();
    setAuthenticated(Boolean(data.session));
    setAuthorized(data.session ? await isCurrentUserAdmin() : false);
    setChecking(false);
  }, []);

  useEffect(() => {
    void checkUser();
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      void checkUser();
    });
    return () => data.subscription.unsubscribe();
  }, [checkUser]);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setChecking(true);
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoginError("登录失败，请检查邮箱和密码。");
      setChecking(false);
      return;
    }
    await checkUser();
  };

  const requestPasswordReset = async () => {
    if (!supabase || !email.trim()) {
      setLoginError("请先填写管理员邮箱。");
      return;
    }
    setLoginError("");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${window.location.pathname}`,
    });
    if (error) {
      setLoginError("发送失败，请检查邮箱后重试。");
      return;
    }
    setResetSent(true);
  };

  if (!isBackendConfigured) return <SetupRequired />;

  if (checking) {
    return (
      <main className="admin-center">
        <LoaderCircle className="spin" />
        <p>正在验证管理员身份…</p>
      </main>
    );
  }

  if (recoveryMode && authenticated) {
    return <ResetPassword onDone={() => setRecoveryMode(false)} />;
  }

  if (!authenticated) {
    return (
      <main className="admin-login">
        <a href="../" className="admin-back"><ArrowLeft size={16} /> 返回网站首页</a>
        <section className="login-card">
          <span className="login-mark"><ShieldCheck /></span>
          <p className="login-kicker">AVIAN RISK ADMIN</p>
          <h1>网站管理后台</h1>
          <p>使用 Supabase 中创建的管理员账号登录。</p>
          <form onSubmit={login}>
            <label>管理员邮箱<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
            <label>密码<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            {loginError && <div className="admin-alert error">{loginError}</div>}
            {resetSent && <div className="admin-alert">设置密码邮件已发送，请前往邮箱查收。</div>}
            <button className="admin-primary" type="submit">登录管理后台</button>
            <button className="password-link" type="button" onClick={() => void requestPasswordReset()}>
              忘记密码 / 首次设置密码
            </button>
          </form>
        </section>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="admin-center">
        <ShieldCheck size={42} />
        <h1>此账号没有管理员权限</h1>
        <p>请在 admin_users 表中添加该账号后再登录。</p>
        <button className="admin-secondary" onClick={() => supabase?.auth.signOut()}>退出登录</button>
      </main>
    );
  }

  return <Dashboard />;
}

function ResetPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("新密码至少需要 8 个字符。");
      return;
    }
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }
    setSaving(true);
    const { error: updateError } = await supabase!.auth.updateUser({ password });
    if (updateError) {
      setError("密码设置失败，请重新打开邮件中的链接。");
      setSaving(false);
      return;
    }
    onDone();
  };

  return (
    <main className="admin-login">
      <section className="login-card">
        <span className="login-mark"><ShieldCheck /></span>
        <p className="login-kicker">SECURE PASSWORD</p>
        <h1>设置管理员密码</h1>
        <p>请设置至少 8 位的新密码。密码只会提交给 Supabase，不会发送给 Codex。</p>
        <form onSubmit={submit}>
          <label>新密码<input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <label>再次输入<input type="password" required minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /></label>
          {error && <div className="admin-alert error">{error}</div>}
          <button className="admin-primary" disabled={saving}>{saving ? "正在保存…" : "保存密码并进入后台"}</button>
        </form>
      </section>
    </main>
  );
}

function SetupRequired() {
  return (
    <main className="admin-login">
      <a href="../" className="admin-back"><ArrowLeft size={16} /> 返回网站首页</a>
      <section className="login-card setup-card">
        <span className="login-mark"><Database /></span>
        <p className="login-kicker">BACKEND SETUP</p>
        <h1>后台代码已经就绪</h1>
        <p>还需要连接 Supabase 项目，配置数据库地址和公开密钥后即可启用登录及数据管理。</p>
        <div className="setup-steps">
          <span><b>1</b> 创建 Supabase 项目</span>
          <span><b>2</b> 运行项目中的 schema.sql</span>
          <span><b>3</b> 配置网站环境变量</span>
        </div>
      </section>
    </main>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<"content" | "consultations" | "audit">("content");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [filter, setFilter] = useState<ContentType | "all">("all");
  const [editing, setEditing] = useState<ContentItem | "new" | null>(null);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");

  const reload = useCallback(async () => {
    setBusy(true);
    setMessage("");
    try {
      const [contentData, consultationData, auditData, profileData] = await Promise.all([
        getAllContent(),
        getConsultations(),
        getAuditLogs(),
        getCurrentAdminProfile(),
      ]);
      setItems(contentData);
      setConsultations(consultationData);
      setAuditLogs(auditData);
      setProfile(profileData);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "读取数据失败");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => void reload(), [reload]);

  const filteredItems = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.type === filter)),
    [filter, items],
  );

  const seedDatabase = async () => {
    setBusy(true);
    try {
      for (const item of seedContent) await saveContent(item);
      setMessage("初始演示数据已写入数据库。");
      await reload();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "初始化失败");
      setBusy(false);
    }
  };

  const deleteItem = async (item: ContentItem) => {
    if (!window.confirm(`确定删除“${item.title}”吗？`)) return;
    try {
      await removeContent(item.id);
      setItems((current) => current.filter((value) => value.id !== item.id));
      setMessage("内容已删除。");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "删除失败");
    }
  };

  const updateStatus = async (id: string, status: Consultation["status"]) => {
    try {
      await setConsultationStatus(id, status);
      setConsultations((current) =>
        current.map((item) => (item.id === id ? { ...item, status } : item)),
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "更新失败");
    }
  };

  return (
    <main className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="../"><ShieldCheck /><span><strong>鸟击风险平台</strong><small>网站管理后台</small></span></a>
        <nav>
          <button className={tab === "content" ? "active" : ""} onClick={() => setTab("content")}>
            <LayoutDashboard /> 内容管理
          </button>
          <button className={tab === "consultations" ? "active" : ""} onClick={() => setTab("consultations")}>
            <Inbox /> 咨询记录
            {consultations.filter((item) => item.status === "new").length > 0 && (
              <em>{consultations.filter((item) => item.status === "new").length}</em>
            )}
          </button>
          <button className={tab === "audit" ? "active" : ""} onClick={() => setTab("audit")}>
            <Database /> 操作日志
          </button>
        </nav>
        <div className="sidebar-bottom">
          <a href="../"><ArrowLeft /> 返回网站首页</a>
          <button onClick={() => supabase?.auth.signOut()}><LogOut /> 退出登录</button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-header">
          <div>
            <p>网站内容中心</p>
            <h1>{tab === "content" ? "内容管理" : tab === "consultations" ? "用户咨询记录" : "操作日志"}</h1>
            {profile && <span className="admin-role">{profile.display_name || "管理员"} · {roleLabels[profile.role]}</span>}
          </div>
          {tab === "content" && (
            <button className="admin-primary compact" onClick={() => setEditing("new")}>
              <Plus /> 新建内容
            </button>
          )}
        </header>

        {message && <div className="admin-alert">{message}</div>}

        {tab === "content" ? (
          <>
            <section className="stats-grid">
              {(Object.keys(typeLabels) as ContentType[]).map((type) => (
                <button key={type} onClick={() => setFilter(type)}>
                  <strong>{items.filter((item) => item.type === type).length}</strong>
                  <span>{typeLabels[type]}</span>
                </button>
              ))}
            </section>
            <div className="content-toolbar">
              <div>
                <button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>全部</button>
                {(Object.keys(typeLabels) as ContentType[]).map((type) => (
                  <button className={filter === type ? "active" : ""} key={type} onClick={() => setFilter(type)}>
                    {typeLabels[type]}
                  </button>
                ))}
              </div>
              {items.length === 0 && <button className="admin-secondary" onClick={seedDatabase}>写入初始数据</button>}
            </div>
            <section className="admin-table-card">
              {busy ? <Loading /> : filteredItems.length === 0 ? <Empty text="暂无内容，点击右上角创建第一条。" /> : (
                <div className="admin-table-wrap">
                  <table>
                    <thead><tr><th>内容</th><th>类型</th><th>发布日期</th><th>状态</th><th>操作</th></tr></thead>
                    <tbody>
                      {filteredItems.map((item) => (
                        <tr key={item.id}>
                          <td><strong>{item.title}</strong><small>{item.category || "未分类"}</small></td>
                          <td><span className={`type-pill ${item.type}`}>{typeLabels[item.type]}</span></td>
                          <td>{item.published_at}</td>
                          <td><span className={item.is_published ? "publish on" : "publish"}>{item.is_published ? "已发布" : "草稿"}</span></td>
                          <td className="row-actions">
                            <button aria-label="编辑" onClick={() => setEditing(item)}><Pencil /></button>
                            <button
                              aria-label="删除"
                              className="danger"
                              disabled={profile?.role !== "super_admin"}
                              title={profile?.role === "super_admin" ? "删除" : "仅超级管理员可删除"}
                              onClick={() => void deleteItem(item)}
                            ><Trash2 /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        ) : tab === "consultations" ? (
          <section className="admin-table-card consultation-list">
            {busy ? <Loading /> : consultations.length === 0 ? <Empty text="还没有用户提交咨询。" /> : consultations.map((item) => (
              <article key={item.id}>
                <div className="consultation-meta">
                  <span className={`consultation-status ${item.status}`}>{item.status === "new" ? "新咨询" : item.status === "processing" ? "处理中" : "已完成"}</span>
                  <time>{formatDate(item.created_at)}</time>
                </div>
                <h2>{item.subject}</h2>
                <p>{item.message}</p>
                <dl>
                  <div><dt>联系人</dt><dd>{item.name}</dd></div>
                  <div><dt>电话</dt><dd>{item.phone}</dd></div>
                  <div><dt>邮箱</dt><dd>{item.email || "—"}</dd></div>
                  <div><dt>单位</dt><dd>{item.organization || "—"}</dd></div>
                </dl>
                <div className="status-actions">
                  <span>处理状态</span>
                  <select value={item.status} onChange={(e) => void updateStatus(item.id, e.target.value as Consultation["status"])}>
                    <option value="new">新咨询</option>
                    <option value="processing">处理中</option>
                    <option value="resolved">已完成</option>
                  </select>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section className="admin-table-card audit-list">
            {busy ? <Loading /> : auditLogs.length === 0 ? <Empty text="暂无操作日志。" /> : auditLogs.map((log) => {
              const title = String(log.new_data?.title || log.old_data?.title || log.new_data?.subject || log.old_data?.subject || log.record_id || "记录");
              return (
                <article key={log.id}>
                  <span className={`audit-action ${log.action}`}>{log.action === "insert" ? "新增" : log.action === "update" ? "修改" : "删除"}</span>
                  <div><strong>{title}</strong><small>{log.table_name} · {formatDate(log.created_at)}</small></div>
                </article>
              );
            })}
          </section>
        )}
      </section>

      {editing && (
        <ContentEditor
          item={editing === "new" ? null : editing}
          canPublish={profile?.role === "reviewer" || profile?.role === "super_admin"}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            setMessage("内容已保存。");
            await reload();
          }}
        />
      )}
    </main>
  );
}

function ContentEditor({ item, canPublish, onClose, onSaved }: {
  item: ContentItem | null;
  canPublish: boolean;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<ContentDraft>(item ? {
    type: item.type,
    slug: item.slug,
    title: item.title,
    summary: item.summary ?? "",
    content: item.content ?? "",
    category: item.category ?? "",
    status: item.status ?? "",
    price: item.price ?? "",
    image_url: item.image_url ?? "",
    file_url: item.file_url ?? "",
    source_url: item.source_url ?? "",
    keywords: item.keywords ?? [],
    published_at: item.published_at,
    sort_order: item.sort_order,
    is_published: item.is_published,
    review_status: item.review_status,
  } : {
    ...emptyDraft,
    is_published: canPublish,
    review_status: canPublish ? "published" : "draft",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = <K extends keyof ContentDraft>(key: K, value: ContentDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const upload = async (file: File, target: "image_url" | "file_url") => {
    setSaving(true);
    setError("");
    try {
      update(target, await uploadSiteFile(file));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "上传失败");
    } finally {
      setSaving(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await saveContent(draft, item?.id);
      await onSaved();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "保存失败");
      setSaving(false);
    }
  };

  return (
    <div className="editor-backdrop" role="dialog" aria-modal="true">
      <form className="content-editor" onSubmit={submit}>
        <header><div><p>{item ? "编辑已有内容" : "创建一条新内容"}</p><h2>{item ? item.title : "新建内容"}</h2></div><button type="button" onClick={onClose}><X /></button></header>
        <div className="editor-fields">
          <label>内容类型<select value={draft.type} onChange={(e) => update("type", e.target.value as ContentType)}>
            {(Object.keys(typeLabels) as ContentType[]).map((type) => <option value={type} key={type}>{typeLabels[type]}</option>)}
          </select></label>
          <label className="wide">标题<input required maxLength={180} value={draft.title} onChange={(e) => update("title", e.target.value)} /></label>
          <label>分类<input value={draft.category ?? ""} onChange={(e) => update("category", e.target.value)} placeholder="例如：行业动态" /></label>
          <label>状态<input value={draft.status ?? ""} onChange={(e) => update("status", e.target.value)} placeholder="例如：现行有效" /></label>
          <label>价格<input value={draft.price ?? ""} onChange={(e) => update("price", e.target.value)} placeholder="例如：¥299 / 询价" /></label>
          <label>发布日期<input type="date" required value={draft.published_at} onChange={(e) => update("published_at", e.target.value)} /></label>
          <label>排序<input type="number" value={draft.sort_order} onChange={(e) => update("sort_order", Number(e.target.value))} /></label>
          <label className="wide">摘要<textarea rows={4} value={draft.summary ?? ""} onChange={(e) => update("summary", e.target.value)} /></label>
          <label className="wide">详情正文<textarea rows={9} value={draft.content ?? ""} onChange={(e) => update("content", e.target.value)} placeholder="每段之间空一行，详情页会自动排版。" /></label>
          <label className="wide">权威来源链接<input type="url" value={draft.source_url ?? ""} onChange={(e) => update("source_url", e.target.value)} placeholder="https://www.caac.gov.cn/..." /></label>
          <label className="wide">搜索关键词<input value={draft.keywords.join("、")} onChange={(e) => update("keywords", e.target.value.split(/[、,，]/).map((value) => value.trim()).filter(Boolean))} placeholder="鸟击防范、机场安全、候鸟迁徙" /></label>
          <label className="wide upload-field">
            封面图片
            <span><FileUp /> 选择图片<input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0], "image_url")} /></span>
            {draft.image_url && <small>{draft.image_url}</small>}
          </label>
          <label className="wide upload-field">
            附件
            <span><FileUp /> 上传 PDF / Word<input type="file" accept=".pdf,.doc,.docx" onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0], "file_url")} /></span>
            {draft.file_url && <small>{draft.file_url}</small>}
          </label>
          <label className="publish-check wide">
            <input
              type="checkbox"
              checked={draft.is_published}
              disabled={!canPublish}
              onChange={(e) => setDraft((current) => ({
                ...current,
                is_published: e.target.checked,
                review_status: e.target.checked ? "published" : "draft",
              }))}
            />
            {canPublish ? "保存后立即发布到网站" : "编辑账号只能保存草稿或提交审核"}
          </label>
          {!canPublish && (
            <label className="publish-check wide">
              <input
                type="checkbox"
                checked={draft.review_status === "pending"}
                onChange={(e) => update("review_status", e.target.checked ? "pending" : "draft")}
              />
              提交给审核管理员
            </label>
          )}
        </div>
        {error && <div className="admin-alert error">{error}</div>}
        <footer><button type="button" className="admin-secondary" onClick={onClose}>取消</button><button className="admin-primary compact" disabled={saving}><Save />{saving ? "正在保存…" : "保存内容"}</button></footer>
      </form>
    </div>
  );
}

function Loading() {
  return <div className="table-empty"><LoaderCircle className="spin" /><p>正在读取数据库…</p></div>;
}

function Empty({ text }: { text: string }) {
  return <div className="table-empty"><Database /><p>{text}</p></div>;
}
