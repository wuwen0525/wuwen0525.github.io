"use client";

import { ArrowLeft, CalendarDays, FileSearch, LoaderCircle, Search, ShieldCheck } from "lucide-react";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { searchPublishedContent } from "../../lib/supabase";
import type { ContentItem, ContentType } from "../../lib/types";
import styles from "./search.module.css";

const typeLabels: Record<ContentType, string> = {
  news: "新闻",
  regulation: "法规",
  report: "报告",
  device: "设备",
};

function SearchContent() {
  const params = useSearchParams();
  const initialKeyword = params.get("q")?.trim() ?? "";
  const initialType = (params.get("type") as ContentType | null) ?? null;
  const [keyword, setKeyword] = useState(initialKeyword);
  const [type, setType] = useState<ContentType | null>(initialType);
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(Boolean(initialKeyword));

  useEffect(() => {
    if (!initialKeyword) return;
    setLoading(true);
    void searchPublishedContent(initialKeyword, initialType ?? undefined)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [initialKeyword, initialType]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = keyword.trim();
    if (!value) return;
    const query = new URLSearchParams({ q: value });
    if (type) query.set("type", type);
    window.history.replaceState(null, "", `?${query.toString()}`);
    setSearched(true);
    setLoading(true);
    try {
      setItems(await searchPublishedContent(value, type ?? undefined));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className={styles.header}>
        <a href="../"><ShieldCheck /><strong>鸟击风险综合服务平台</strong></a>
        <a href="../"><ArrowLeft /> 返回首页</a>
      </header>
      <main className={styles.page}>
        <section className={styles.searchHero}>
          <span>DATABASE SEARCH</span>
          <h1>全站资料搜索</h1>
          <p>实时检索数据库中的法规、行业动态、研究报告和设备资料</p>
          <form onSubmit={submit}>
            <Search />
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="输入标题、分类或关键词…" />
            <button>搜索</button>
          </form>
          <div className={styles.filters}>
            <button className={!type ? styles.active : ""} onClick={() => setType(null)}>全部</button>
            {(Object.keys(typeLabels) as ContentType[]).map((value) => (
              <button className={type === value ? styles.active : ""} key={value} onClick={() => setType(value)}>{typeLabels[value]}</button>
            ))}
          </div>
        </section>

        <section className={styles.results}>
          <div className={styles.resultHeading}>
            <h2>{searched ? `搜索结果 ${items.length} 条` : "请输入关键词开始搜索"}</h2>
          </div>
          {loading ? (
            <div className={styles.empty}><LoaderCircle className={styles.spin} /><p>正在查询数据库…</p></div>
          ) : searched && items.length === 0 ? (
            <div className={styles.empty}><FileSearch /><p>未找到匹配资料，请尝试更换关键词。</p></div>
          ) : (
            <div className={styles.grid}>
              {items.map((item) => (
                <a href={`../detail/?id=${item.id}`} key={item.id}>
                  {item.image_url ? <img src={item.image_url} alt="" /> : <div className={styles.placeholder}><FileSearch /></div>}
                  <div>
                    <span className={`${styles.type} ${styles[item.type]}`}>{typeLabels[item.type]}</span>
                    <h3>{item.title}</h3>
                    <p>{item.summary || "点击查看详细资料"}</p>
                    <footer><span><CalendarDays />{item.published_at}</span><strong>查看详情</strong></footer>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default function SearchPage() {
  return <Suspense fallback={<div className={styles.empty}><LoaderCircle className={styles.spin} /></div>}><SearchContent /></Suspense>;
}
