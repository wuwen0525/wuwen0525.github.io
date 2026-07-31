import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type {
  AdminProfile,
  AuditLog,
  Consultation,
  ContentDraft,
  ContentItem,
  ContentType,
} from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const isBackendConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isBackendConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export async function getPublishedContent(type: ContentType, limit = 20) {
  if (!supabase) return [] as ContentItem[];

  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("type", type)
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as ContentItem[];
}

export async function getContentById(id: string) {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  return data as ContentItem | null;
}

export async function searchPublishedContent(keyword: string, type?: ContentType) {
  if (!supabase) return [] as ContentItem[];
  const escaped = keyword.replace(/[,%()]/g, " ").trim();
  let query = supabase
    .from("content_items")
    .select("*")
    .eq("is_published", true)
    .or(
      `title.ilike.%${escaped}%,summary.ilike.%${escaped}%,category.ilike.%${escaped}%,content.ilike.%${escaped}%`,
    )
    .order("published_at", { ascending: false })
    .limit(50);
  if (type) query = query.eq("type", type);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as ContentItem[];
}

export async function submitConsultation(
  value: Omit<Consultation, "id" | "status" | "created_at" | "updated_at">,
) {
  if (!supabase) throw new Error("网站数据库尚未配置");
  const { error } = await supabase.from("consultations").insert(value);
  if (error) throw error;
}

export async function getAllContent() {
  if (!supabase) return [] as ContentItem[];
  const { data, error } = await supabase
    .from("content_items")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ContentItem[];
}

export async function saveContent(draft: ContentDraft, id?: string) {
  if (!supabase) throw new Error("网站数据库尚未配置");
  const query = id
    ? supabase.from("content_items").update(draft).eq("id", id)
    : supabase.from("content_items").insert(draft);
  const { error } = await query;
  if (error) throw error;
}

export async function removeContent(id: string) {
  if (!supabase) throw new Error("网站数据库尚未配置");
  const { error } = await supabase.from("content_items").delete().eq("id", id);
  if (error) throw error;
}

export async function getConsultations() {
  if (!supabase) return [] as Consultation[];
  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Consultation[];
}

export async function setConsultationStatus(id: string, status: Consultation["status"]) {
  if (!supabase) throw new Error("网站数据库尚未配置");
  const { error } = await supabase.from("consultations").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function uploadSiteFile(file: File) {
  if (!supabase) throw new Error("网站数据库尚未配置");
  const safeName = file.name.replace(/[^\w.\-]+/g, "-");
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${safeName}`;
  const { error } = await supabase.storage.from("site-files").upload(path, file);
  if (error) throw error;
  const { data } = supabase.storage.from("site-files").getPublicUrl(path);
  return data.publicUrl;
}

export async function isCurrentUserAdmin() {
  if (!supabase) return false;
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return false;
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  return !error && Boolean(data);
}

export async function getCurrentAdminProfile() {
  if (!supabase) return null;
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return null;
  const { data, error } = await supabase
    .from("admin_users")
    .select("*")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (error) throw error;
  return data as AdminProfile | null;
}

export async function getAuditLogs() {
  if (!supabase) return [] as AuditLog[];
  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return (data ?? []) as AuditLog[];
}
