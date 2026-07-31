"use client";

import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Binoculars,
  Bird,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleUserRound,
  Clock3,
  FileSearch,
  FileText,
  Headphones,
  Leaf,
  Mail,
  Menu,
  Microscope,
  Phone,
  Radar,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { getPublishedContent, isBackendConfigured, submitConsultation } from "../lib/supabase";

const navigation = [
  ["首页", "#top"],
  ["法律法规", "search/?type=regulation&q=机场"],
  ["鸟类设备", "search/?type=device&q=设备"],
  ["鸟类测报", "search/?q=鸟情"],
  ["综合治理", "search/?q=综合治理"],
  ["鸟击鉴定", "search/?q=鉴定"],
  ["其他生物", "search/?q=动物侵入"],
  ["研究报告", "search/?type=report&q=报告"],
  ["专业服务", "#consultation"],
  ["关于我们", "#contact"],
];

const businessItems = [
  {
    title: "法律法规",
    subtitle: "全国鸟击法律制度",
    desc: "版本更新与权威解读",
    icon: FileText,
    tone: "blue",
    image: "law",
    href: "search/?type=regulation&q=机场",
  },
  {
    title: "鸟类设备",
    subtitle: "专业设备选型指南",
    desc: "技术参数与应用场景",
    icon: Radar,
    tone: "green",
    image: "radar",
    href: "search/?type=device&q=设备",
  },
  {
    title: "鸟类测报",
    subtitle: "鸟情监测与分析",
    desc: "风险评估与预警",
    icon: BarChart3,
    tone: "cyan",
    image: "birds",
    href: "search/?q=鸟情",
  },
  {
    title: "综合治理",
    subtitle: "综合治理方案",
    desc: "技术措施与案例",
    icon: Leaf,
    tone: "orange",
    image: "wetland",
    href: "search/?q=综合治理",
  },
  {
    title: "鸟击鉴定",
    subtitle: "专业鉴定服务",
    desc: "科学检测权威",
    icon: Microscope,
    tone: "violet",
    image: "feather",
    href: "search/?q=鸟击鉴定",
  },
  {
    title: "其他生物",
    subtitle: "其他生物风险管理",
    desc: "监测与防控",
    icon: Binoculars,
    tone: "indigo",
    image: "wildlife",
    href: "search/?q=动物侵入",
  },
];

const regulations = [
  ["《民用机场鸟击防范管理规定》", "现行有效", "2024-05-01", "#"],
  ["《野生动物保护法》", "现行有效", "2023-12-29", "#"],
  ["《中华人民共和国生物安全法》", "现行有效", "2021-04-15", "#"],
  ["《民用航空安全管理条例》", "现行有效", "2020-03-01", "#"],
  ["《机场运行安全管理规定》", "现行有效", "2019-07-01", "#"],
];

const news = [
  ["法规更新", "《民用机场鸟击防范管理规定》修订解读", "2024-05-24", "#"],
  ["行业动态", "全国民航鸟击风险趋势月报（2024.04）", "2024-05-20", "#"],
  ["研究报告", "2024年春季迁徙期鸟情分析报告发布", "2024-05-18", "#"],
  ["平台公告", "关于优化报告下载服务的通知", "2024-05-15", "#"],
];

const reports = [
  ["全国民航鸟击风险趋势报告", "2024", "¥299", "#"],
  ["机场鸟击防范设备评估报告", "设备评估", "¥199", "#"],
  ["重点机场鸟情监测分析报告", "鸟情监测", "¥399", "#"],
  ["鸟击事件分析与防范建议", "风险研判", "¥259", "#"],
];

const services = [
  ["鸟击物种鉴定（基础版）", "羽毛 / 血液 / 组织样本", "¥600 起", Microscope],
  ["设备选型建议服务", "根据需求推荐适配设备", "¥800 起", Radar],
  ["基础鸟情分析报告", "区域鸟情研判分析", "¥1200 起", BarChart3],
  ["研究报告解读服务", "专业解读与建议", "¥500 起", BookOpen],
] as const;

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="返回首页">
      <span className="brand-mark">
        <ShieldCheck size={25} strokeWidth={1.8} />
        <Bird size={13} className="brand-bird" />
      </span>
      <span>
        <strong>鸟击防范与生物风险综合服务平台</strong>
        <small>专业 · 科学 · 安全 · 共建和谐生态</small>
      </span>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header" id="top">
      <div className="header-inner">
        <Brand />
        <nav className={open ? "nav open" : "nav"} aria-label="主导航">
          {navigation.map(([label, href], index) => (
            <a
              className={index === 0 ? "active" : ""}
              href={href}
              key={label}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <a className="search-link" aria-label="全站搜索" href="search/">
            <Search size={18} />
            <span>全站搜索</span>
          </a>
          <a className="primary small header-button-link" href="admin/">专业数据入口</a>
          <a className="ghost small header-button-link" href="admin/">管理员登录</a>
          <button
            className="menu-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "关闭菜单" : "打开菜单"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("avian-recent-searches") ?? "[]");
      if (Array.isArray(saved)) setRecentSearches(saved.slice(0, 5));
    } catch {
      localStorage.removeItem("avian-recent-searches");
    }
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const keyword = query.trim();
    if (!keyword) {
      setMessage("请输入搜索内容");
      return;
    }
    const next = [keyword, ...recentSearches.filter((item) => item !== keyword)].slice(0, 5);
    setRecentSearches(next);
    localStorage.setItem("avian-recent-searches", JSON.stringify(next));
    localStorage.setItem("avian-last-visit", new Date().toISOString());
    setMessage(`正在搜索“${keyword}”…`);
    window.location.href = `search/?q=${encodeURIComponent(keyword)}`;
  };

  return (
    <section className="hero">
      <div className="hero-content">
        <span className="eyebrow">
          <Sparkles size={15} /> AVIATION WILDLIFE RISK
        </span>
        <h1>鸟击防范与生物风险<br />综合服务平台</h1>
        <p className="hero-links">法规查询 <i /> 鸟情测报 <i /> 设备选型 <i /> 风险治理 <i /> 鸟击鉴定</p>
        <form className="hero-search" onSubmit={submit}>
          <Search size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索法律法规、设备、报告、服务等内容..."
            aria-label="搜索平台内容"
          />
          <button>搜索</button>
        </form>
        <div className="hot-search">
          <strong>热门搜索：</strong>
          {["鸟击防范", "机场鸟情", "驱鸟设备", "鸟击鉴定", "风险治理"].map((item) => (
            <button key={item} onClick={() => setQuery(item)}>{item}</button>
          ))}
        </div>
        {recentSearches.length > 0 && (
          <div className="recent-searches">
            <strong>最近搜索：</strong>
            {recentSearches.map((item) => (
              <button key={item} onClick={() => setQuery(item)}>{item}</button>
            ))}
            <button
              className="clear-searches"
              onClick={() => {
                localStorage.removeItem("avian-recent-searches");
                setRecentSearches([]);
              }}
            >
              清除
            </button>
          </div>
        )}
        {message && <div className="search-message">{message}</div>}
      </div>
      <div className="hero-stat">
        <span><strong>28</strong>年</span>
        <small>行业经验沉淀</small>
      </div>
    </section>
  );
}

function BusinessGrid() {
  return (
    <section className="business-grid" aria-label="核心业务">
      {businessItems.map(({ title, subtitle, desc, icon: Icon, tone, image, href }) => (
        <a className={`business-card ${image}`} href={href} key={title}>
          <div className="business-image" />
          <div className="business-body">
            <span className={`icon-badge ${tone}`}><Icon size={19} /></span>
            <h3>{title}</h3>
            <p>{subtitle}</p>
            <small>{desc}</small>
            <span className="detail-link">查看详情 <ChevronRight size={14} /></span>
          </div>
        </a>
      ))}
    </section>
  );
}

function UserPanel() {
  return (
    <section className="side-card user-panel">
      <div className="side-title">用户中心</div>
      <div className="user-row">
        <span className="avatar"><CircleUserRound size={34} /></span>
        <div>
          <strong>登录后享受更多服务</strong>
          <small>收藏、下载与咨询一站管理</small>
        </div>
      </div>
      <div className="button-row">
        <a className="primary user-action-link" href="admin/">管理员登录</a>
        <a className="outline user-action-link" href="#consultation">提交咨询</a>
      </div>
    </section>
  );
}

function QuickPanel() {
  const entries = [
    ["研究报告", FileText, "blue", "search/?type=report&q=报告"],
    ["设备服务", Radar, "green", "search/?type=device&q=设备"],
    ["鸟击鉴定", Microscope, "orange", "search/?q=鸟击鉴定"],
    ["专业咨询", Headphones, "violet", "#consultation"],
  ] as const;
  return (
    <section className="side-card">
      <div className="side-title">快速入口</div>
      <div className="quick-grid">
        {entries.map(([label, Icon, tone, href]) => (
          <a href={href} key={label}>
            <span className={`quick-icon ${tone}`}><Icon size={21} /></span>
            <strong>{label}</strong>
          </a>
        ))}
      </div>
    </section>
  );
}

function NewsPanel({ data = news }: { data?: string[][] }) {
  return (
    <section className="side-card news-panel">
      <div className="side-heading"><span className="side-title">最新动态</span><a href="search/?type=news&q=鸟击">更多 <ChevronRight size={13} /></a></div>
      <div className="news-list">
        {data.map(([tag, title, date, href], index) => (
          <a href={href && href !== "#" ? href : "search/?type=news&q=鸟击"} key={title}>
            <span className={`news-tag tag-${index}`}>{tag}</span>
            <strong>{title}</strong>
            <time>{date}</time>
          </a>
        ))}
      </div>
    </section>
  );
}

function Regulations({ data = regulations }: { data?: string[][] }) {
  return (
    <section className="content-card regulations">
      <SectionHeading title="最新法规" href="search/?type=regulation&q=机场" />
      <div className="regulation-list">
        {data.map(([title, status, date, href], index) => (
          <a href={href && href !== "#" ? href : "search/?type=regulation&q=机场"} key={title}>
            <span className="number">{index + 1}</span>
            <strong>{title}</strong>
            <em>{status}</em>
            <time>{date}</time>
          </a>
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ title, href }: { title: string; href: string }) {
  return (
    <div className="section-heading">
      <h2>{title}</h2>
      <a href={href}>更多 <ChevronRight size={13} /></a>
    </div>
  );
}

function Reports({ data = reports }: { data?: string[][] }) {
  return (
    <section className="content-card reports">
      <SectionHeading title="热门研究报告" href="search/?type=report&q=报告" />
      <div className="report-grid">
        {data.map(([title, category, price, href], index) => (
          <a className="report" href={href && href !== "#" ? href : "search/?type=report&q=报告"} key={title}>
            <div className={`report-cover cover-${index}`}>
              <small>AVIATION RISK</small>
              <Bird size={24} />
              <strong>{category}</strong>
              <span>研究报告</span>
            </div>
            <h3>{title}</h3>
            <div><em>{price}</em><span>查看详情</span></div>
          </a>
        ))}
      </div>
    </section>
  );
}

function Services() {
  return (
    <section className="content-card services">
      <SectionHeading title="标准化基础服务" href="#consultation" />
      <div className="service-list">
        {services.map(([title, desc, price, Icon], index) => (
          <a href="#consultation" key={title}>
            <span className={`service-icon service-${index}`}><Icon size={19} /></span>
            <span><strong>{title}</strong><small>{desc}</small></span>
            <em>{price}</em>
          </a>
        ))}
      </div>
    </section>
  );
}

function Contact({ onConsult }: { onConsult: () => void }) {
  return (
    <section className="side-card contact" id="contact">
      <div className="side-title">联系我们</div>
      <div className="contact-body">
        <div className="contact-lines">
          <p><Phone size={17} /><strong>400-123-4567</strong></p>
          <p><Mail size={17} />service@avianrisk.com</p>
          <p><Clock3 size={17} />工作日 9:00–18:00</p>
          <button className="primary" onClick={onConsult}>在线咨询</button>
        </div>
        <div className="qr">
          <span className="qr-pattern" />
          <small>关注公众号</small>
        </div>
      </div>
    </section>
  );
}

function ConsultationBanner({ onConsult }: { onConsult: () => void }) {
  const benefits = [
    ["专业团队", "资深专家", CircleUserRound],
    ["定制方案", "量身定制", FileSearch],
    ["全程服务", "跟踪支持", Headphones],
    ["质量保障", "专业可靠", ShieldCheck],
  ] as const;
  return (
    <section className="consultation" id="consultation">
      <div className="consultation-title">
        <span className="bird-orbit"><Bird /></span>
        <div><h2>需要专业的定制化服务？</h2><p>我们的专家团队为您提供一对一的专业咨询与解决方案</p></div>
      </div>
      <div className="benefits">
        {benefits.map(([title, desc, Icon]) => (
          <div key={title}><Icon /><span><strong>{title}</strong><small>{desc}</small></span></div>
        ))}
      </div>
      <button className="primary" onClick={onConsult}>预约专业咨询 <ArrowRight size={16} /></button>
    </section>
  );
}

function Footer() {
  const trust = [
    ["专业权威", "专业团队，权威认证", BadgeCheck],
    ["数据安全", "严格保护，安全可靠", ShieldCheck],
    ["服务保障", "全程跟踪，质量保证", Bell],
    ["技术支持", "专业技术，持续支持", Headphones],
    ["合作共赢", "开放合作，共同发展", CircleUserRound],
  ] as const;
  return (
    <footer>
      <div className="trust-bar">
        {trust.map(([title, desc, Icon]) => (
          <div key={title}><Icon /><span><strong>{title}</strong><small>{desc}</small></span></div>
        ))}
      </div>
      <div className="footer-bottom">
        <Brand />
        <p>© 2026 鸟击防范与生物风险综合服务平台 · 页面数据为原型演示</p>
        <div><a href="search/?q=隐私">隐私政策</a><a href="#contact">联系我们</a></div>
      </div>
    </footer>
  );
}

function ConsultationDialog({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    organization: "",
    subject: "",
    message: "",
    website: "",
  });
  const [openedAt] = useState(() => Date.now());
  const [state, setState] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [notice, setNotice] = useState("");

  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.website || Date.now() - openedAt < 1200) {
      setState("error");
      setNotice("提交过于频繁，请稍后重试。");
      return;
    }
    setState("sending");
    setNotice("");
    try {
      await submitConsultation({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        organization: form.organization.trim() || null,
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setState("success");
      setNotice("咨询已提交，我们会尽快与您联系。");
    } catch (error) {
      setState("error");
      setNotice(
        isBackendConfigured
          ? error instanceof Error ? error.message : "提交失败，请稍后重试。"
          : "后台数据库正在配置中，请稍后再试。",
      );
    }
  };

  return (
    <div className="public-modal" role="dialog" aria-modal="true" aria-label="在线咨询">
      <form className="consult-form" onSubmit={submit}>
        <header>
          <div><small>PROFESSIONAL CONSULTATION</small><h2>预约专业咨询</h2></div>
          <button type="button" aria-label="关闭" onClick={onClose}><X /></button>
        </header>
        {state === "success" ? (
          <div className="consult-success">
            <span><Send /></span>
            <h3>提交成功</h3>
            <p>{notice}</p>
            <button type="button" className="primary" onClick={onClose}>完成</button>
          </div>
        ) : (
          <>
            <div className="consult-fields">
              <label>姓名<input required maxLength={80} value={form.name} onChange={(e) => update("name", e.target.value)} /></label>
              <label>联系电话<input required maxLength={30} value={form.phone} onChange={(e) => update("phone", e.target.value)} /></label>
              <label>邮箱<input type="email" maxLength={120} value={form.email} onChange={(e) => update("email", e.target.value)} /></label>
              <label>单位名称<input maxLength={120} value={form.organization} onChange={(e) => update("organization", e.target.value)} /></label>
              <label className="wide">咨询主题<input required maxLength={120} value={form.subject} onChange={(e) => update("subject", e.target.value)} /></label>
              <label className="wide">需求说明<textarea required maxLength={3000} rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} placeholder="请简单描述您的机场、项目或服务需求…" /></label>
              <label className="consult-honeypot" aria-hidden="true">网站<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => update("website", e.target.value)} /></label>
            </div>
            {notice && <div className="consult-notice">{notice}</div>}
            <footer>
              <button type="button" className="outline" onClick={onClose}>取消</button>
              <button className="primary" disabled={state === "sending"}>{state === "sending" ? "正在提交…" : "提交咨询"}</button>
            </footer>
          </>
        )}
      </form>
    </div>
  );
}

export default function Home() {
  const [newsData, setNewsData] = useState(news);
  const [regulationData, setRegulationData] = useState(regulations);
  const [reportData, setReportData] = useState(reports);
  const [consultOpen, setConsultOpen] = useState(false);

  useEffect(() => {
    if (!isBackendConfigured) return;
    void Promise.all([
      getPublishedContent("news", 6),
      getPublishedContent("regulation", 6),
      getPublishedContent("report", 4),
    ]).then(([newsItems, regulationItems, reportItems]) => {
      if (newsItems.length) {
        setNewsData(newsItems.map((item) => [
          item.category || "平台动态",
          item.title,
          item.published_at,
          `detail/?id=${item.id}`,
        ]));
      }
      if (regulationItems.length) {
        setRegulationData(regulationItems.map((item) => [
          item.title,
          item.status || "现行有效",
          item.published_at,
          `detail/?id=${item.id}`,
        ]));
      }
      if (reportItems.length) {
        setReportData(reportItems.map((item) => [
          item.title,
          item.category || "研究报告",
          item.price || "查看详情",
          `detail/?id=${item.id}`,
        ]));
      }
    }).catch(() => {
      // 数据库暂时不可用时继续显示内置初始数据，避免首页空白。
    });
  }, []);

  return (
    <>
      <Header />
      <main>
        <div className="dashboard">
          <div className="primary-column">
            <Hero />
            <BusinessGrid />
            <div className="content-grid">
              <Regulations data={regulationData} />
              <Reports data={reportData} />
              <Services />
            </div>
          </div>
          <aside>
            <UserPanel />
            <QuickPanel />
            <NewsPanel data={newsData} />
            <Contact onConsult={() => setConsultOpen(true)} />
          </aside>
        </div>
        <ConsultationBanner onConsult={() => setConsultOpen(true)} />
      </main>
      <Footer />
      {consultOpen && <ConsultationDialog onClose={() => setConsultOpen(false)} />}
    </>
  );
}
