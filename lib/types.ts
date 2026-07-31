export type ContentType = "news" | "regulation" | "report" | "device";

export type ContentItem = {
  id: string;
  type: ContentType;
  slug: string | null;
  title: string;
  summary: string | null;
  content: string | null;
  category: string | null;
  status: string | null;
  price: string | null;
  image_url: string | null;
  file_url: string | null;
  source_url: string | null;
  keywords: string[];
  published_at: string;
  sort_order: number;
  is_published: boolean;
  review_status: "draft" | "pending" | "published" | "rejected";
  created_at: string;
  updated_at: string;
};

export type Consultation = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  organization: string | null;
  subject: string;
  message: string;
  status: "new" | "processing" | "resolved";
  created_at: string;
  updated_at: string;
};

export type ContentDraft = Pick<
  ContentItem,
  | "type"
  | "slug"
  | "title"
  | "summary"
  | "content"
  | "category"
  | "status"
  | "price"
  | "image_url"
  | "file_url"
  | "source_url"
  | "keywords"
  | "published_at"
  | "sort_order"
  | "is_published"
  | "review_status"
>;

export type AdminRole = "editor" | "reviewer" | "super_admin";

export type AdminProfile = {
  user_id: string;
  display_name: string | null;
  role: AdminRole;
  created_at: string;
};

export type AuditLog = {
  id: number;
  actor_id: string | null;
  action: "insert" | "update" | "delete";
  table_name: string;
  record_id: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
};
