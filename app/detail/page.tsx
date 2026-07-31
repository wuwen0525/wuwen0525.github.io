"use client";

import {
  ArrowLeft,
  CalendarDays,
  Download,
  ExternalLink,
  FileText,
  LoaderCircle,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getContentById } from "../../lib/supabase";
import type { ContentItem, ContentType } from "../../lib/types";
import styles from "./detail.module.css";

const typeLabels: Record<ContentType, string> = {
  news: "新闻动态",
  regulation: "法律法规",
  report: "研究报告",
  device: "设备产品",
};

function DetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") ?? "";
  const [item, setItem] = useState<ContentItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("缺少内容编号");
      setLoading(false);
      return;
    }
    void getContentById(id)
      .then((data) => {
        if (!data) setError("内容不存在或尚未发布");
        setItem(data);
      })
      .catch(() => setError("读取内容失败，请稍后重试"))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className={styles.state}><LoaderCircle className={styles.spin} /><p>正在读取数据库…</p></div>;
  }

  if (error || !item) {
    return (
      <div className={styles.state}>
        <FileText />
        <h1>暂时无法显示</h1>
        <p>{error}</p>
        <a href="../"><ArrowLeft /> 返回首页</a>
      </div>
    );
  }

  const paragraphs = (item.content || item.summary || "暂无详细说明")
    .split(/\n{2,}/)
    .filter(Boolean);

  return (
    <>
      <header className={styles.header}>
        <a href="../" className={styles.brand}><ShieldCheck /><span><strong>鸟击风险综合服务平台</strong><small>专业 · 科学 · 安全</small></span></a>
        <a href="../search/" className={styles.searchLink}>全站搜索</a>
      </header>
      <main className={styles.page}>
        <a href="../" className={styles.back}><ArrowLeft /> 返回首页</a>
        <article className={styles.article}>
          <div className={styles.hero}>
            <div>
              <span className={styles.type}>{typeLabels[item.type]}</span>
              <h1>{item.title}</h1>
              <p>{item.summary}</p>
              <div className={styles.meta}>
                <span><CalendarDays />{item.published_at}</span>
                {item.category && <span><Tag />{item.category}</span>}
                {item.status && <em>{item.status}</em>}
              </div>
            </div>
            {item.image_url && <img src={item.image_url} alt={item.title} />}
          </div>

          <div className={styles.body}>
            <div className={styles.content}>
              {paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
            <aside>
              <h2>资料信息</h2>
              <dl>
                <div><dt>资料类型</dt><dd>{typeLabels[item.type]}</dd></div>
                <div><dt>发布日期</dt><dd>{item.published_at}</dd></div>
                <div><dt>资料状态</dt><dd>{item.status || "已发布"}</dd></div>
                {item.price && <div><dt>参考价格</dt><dd className={styles.price}>{item.price}</dd></div>}
              </dl>
              {item.file_url && <a className={styles.primaryAction} href={item.file_url} target="_blank" rel="noreferrer"><Download /> 下载附件</a>}
              {item.source_url && <a className={styles.secondaryAction} href={item.source_url} target="_blank" rel="noreferrer"><ExternalLink /> 查看权威来源</a>}
            </aside>
          </div>
        </article>
      </main>
    </>
  );
}

export default function DetailPage() {
  return <Suspense fallback={<div className={styles.state}><LoaderCircle className={styles.spin} /></div>}><DetailContent /></Suspense>;
}
