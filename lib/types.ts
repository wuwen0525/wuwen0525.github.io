export type ContentType = "news" | "regulation" | "report" | "device";

export type ContentItem = {
  id: string;
  type: ContentType;
  title: string;
  summary: string | null;
  category: string | null;
  status: string | null;
  price: string | null;
  image_url: string | null;
  file_url: string | null;
  published_at: string;
  sort_order: number;
  is_published: boolean;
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
  | "title"
  | "summary"
  | "category"
  | "status"
  | "price"
  | "image_url"
  | "file_url"
  | "published_at"
  | "sort_order"
  | "is_published"
>;
