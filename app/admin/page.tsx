"use client";
import { useState, useEffect } from "react";
import {
  ShieldCheck,
  KeyRound,
  LogOut,
  MessagesSquare,
  RefreshCw,
  Check,
  Eye,
  EyeOff,
  Search,
  ExternalLink,
  Star,
  Inbox,
} from "lucide-react";
import "./panel.css";
const fa = (x: number) => x.toLocaleString("fa-IR");
const statuses: Record<string, string> = {
  all: "همه",
  pending: "در انتظار تأیید",
  published: "منتشرشده",
  rejected: "ردشده",
};
const sentiment: Record<string, string> = {
  positive: "مثبت",
  negative: "منفی",
  neutral: "خنثی",
  unknown: "تحلیل‌نشده",
};
type Review = {
  id: string;
  name: string;
  body: string;
  stars: number;
  status: string;
  sentiment: string;
  created: number;
};
type Panel = { list: Review[]; configured: boolean; model: string };
export default function Admin() {
  const [data, set] = useState<Panel | null>(null),
    [loading, load] = useState(true),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [msg, notify] = useState("");
  const [config, settings] = useState(false),
    [filter, choose] = useState("all"),
    [query, search] = useState(""),
    [show, toggle] = useState(false);
  async function api(action: string, body: object = {}) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...body }),
    });
    if (res.status === 401) set(null);
    const result: any = await res.json();
    if (!res.ok) throw Error(result.error || "خطای سرور");
    return result;
  }
  async function refresh() {
    set(await api("admin"));
  }
  useEffect(() => {
    document.title = "مدیریت نظرات | Examina";
    const init = () => {
      set(null);
      load(true);
      refresh()
        .catch((e) => {
          if (e.message !== "وارد پنل شوید.") fail(e.message);
        })
        .finally(() => load(false));
    };
    init();
    function restore(e: PageTransitionEvent) {
      if (e.persisted) init();
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    wait(true);
    fail("");
    notify("");
    try {
      await fn();
    } catch (e: any) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  const status = (
    <>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {msg && (
        <div className="success" role="status">
          {msg}
        </div>
      )}
    </>
  );
  const logo = (
    <div className="brand" dir="ltr">
      <img width="36" src="/favicon.svg" alt="" />
      Examina
    </div>
  );
  if (loading) return <div className="gate">در حال بررسی ورود…</div>;
  if (!data)
    return (
      <main className="gate">
        <section>
          {logo}
          <i>
            <ShieldCheck />
          </i>
          <h1>ورود به پنل مدیریت</h1>
          <p>برای مدیریت نظرات و تنظیمات تحلیل، رمز مدیر را وارد کنید.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const password = new FormData(e.currentTarget).get("password");
              run(async () => {
                await api("login", { password });
                toggle(false);
                await refresh();
              });
            }}
          >
            <label>
              رمز مدیریت
              <div className="pass">
                <input
                  name="password"
                  required
                  dir="ltr"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  aria-label={show ? "پنهان کردن رمز" : "نمایش رمز"}
                  onClick={() => toggle(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </label>
            {status}
            <button className="blue wide" disabled={busy}>
              {busy ? "در حال ورود…" : "ورود به پنل"}
            </button>
          </form>
          <a href="/">بازگشت به آزمون‌ساز</a>
        </section>
      </main>
    );
  const list = data.list.filter(
    (r) =>
      (filter === "all" || r.status === filter) &&
      (r.name + " " + r.body).includes(query.trim()),
  );
  const avg = data.list.reduce((a, r) => a + r.stars, 0) / data.list.length;
  function switchTo(v: boolean) {
    settings(v);
    notify("");
    fail("");
  }
  return (
    <div className="panel">
      <aside>
        {logo}
        <small>پنل مدیریت</small>
        <button
          className={!config ? "current" : ""}
          onClick={() => switchTo(false)}
        >
          <MessagesSquare />
          مدیریت نظرات
        </button>
        <button
          className={config ? "current" : ""}
          onClick={() => switchTo(true)}
        >
          <KeyRound />
          تنظیمات تحلیل
        </button>
        <a href="/">
          <ExternalLink />
          مشاهده سایت
        </a>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              await api("logout");
              set(null);
              settings(false);
              search("");
              choose("all");
            })
          }
        >
          <LogOut />
          خروج
        </button>
      </aside>
      <main>
        <div className="between">
          <h1>{config ? "تنظیمات تحلیل نظرات" : "مدیریت نظرات"}</h1>
          <button disabled={busy} onClick={() => run(refresh)}>
            <RefreshCw />
            به‌روزرسانی
          </button>
        </div>
        {status}
        {config ? (
          <section>
            <h2>اتصال به AvalAI</h2>
            <p>
              برای تحلیل نظرات با Jev از شناسهٔ jev-latest استفاده کنید. کلید
              مدیر به‌صورت رمزگذاری‌شده روی سرور ذخیره می‌شود.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget,
                  payload = Object.fromEntries(new FormData(form));
                run(async () => {
                  await api("setup", payload);
                  (form.elements.namedItem("key") as HTMLInputElement).value =
                    "";
                  await refresh();
                  notify("اتصال برقرار شد و تنظیمات ذخیره شد.");
                });
              }}
            >
              <label>
                شناسهٔ مدل
                <input
                  dir="ltr"
                  name="model"
                  required
                  defaultValue={data.model}
                />
              </label>
              <label>
                کلید API اول‌ای‌آی
                <input
                  dir="ltr"
                  type="password"
                  name="key"
                  required={!data.configured}
                  autoComplete="off"
                  placeholder={data.configured ? "••••••••" : "sk-..."}
                />
              </label>
              {data.configured && (
                <small>برای حفظ کلید فعلی این کادر را خالی بگذارید.</small>
              )}
              <button className="blue" disabled={busy}>
                {busy ? "در حال بررسی…" : "تست و ذخیره"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <div className="metrics">
              {["all", "pending", "published"].map((s) => (
                <button key={s} onClick={() => choose(s)}>
                  {s === "all" ? "کل نظرات" : statuses[s]}
                  <b>
                    {fa(
                      data.list.filter((r) => s === "all" || s === r.status)
                        .length,
                    )}
                  </b>
                </button>
              ))}
              <div>
                میانگین امتیاز
                <b>
                  {data.list.length
                    ? avg.toLocaleString("fa-IR", { maximumFractionDigits: 1 })
                    : "—"}{" "}
                  <Star fill="#ffc443" color="#ffc443" />
                </b>
              </div>
            </div>
            {!data.configured && (
              <button className="outline" onClick={() => switchTo(true)}>
                برای تحلیل خودکار، کلید AvalAI را تنظیم کنید
              </button>
            )}
            <section>
              <div className="between">
                <div className="row wrap">
                  {Object.keys(statuses).map((s) => (
                    <button
                      key={s}
                      className={filter === s ? "blue" : "outline"}
                      onClick={() => choose(s)}
                    >
                      {statuses[s]}
                    </button>
                  ))}
                </div>
                <label className="find">
                  <Search />
                  <input
                    type="search"
                    placeholder="جست‌وجوی نام یا متن"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
              </div>
              {!list.length && (
                <div className="empty">
                  <Inbox />
                  <p>
                    {data.list.length
                      ? "نتیجه‌ای پیدا نشد."
                      : "هنوز نظری ثبت نشده است."}
                  </p>
                </div>
              )}
              {list.map((r) => (
                <article key={r.id}>
                  <div className="row wrap">
                    <b>{r.name}</b>
                    <span className="gold">{"★".repeat(r.stars)}</span>
                    <small>
                      {new Date(r.created).toLocaleDateString("fa-IR")}
                    </small>
                    <small>{sentiment[r.sentiment]}</small>
                    <strong className={r.status}>{statuses[r.status]}</strong>
                  </div>
                  <p dir="auto">{r.body || "فقط امتیاز"}</p>
                  <div className="row wrap">
                    {["published", "pending", "rejected"]
                      .filter((s) => s !== r.status)
                      .map((s) => (
                        <button
                          key={s}
                          className={s === "published" ? "blue" : "outline"}
                          disabled={busy}
                          onClick={() =>
                            run(async () => {
                              await api("moderate", { id: r.id, status: s });
                              await refresh();
                            })
                          }
                        >
                          {s === "published" ? (
                            <>
                              <Check />
                              تأیید و انتشار
                            </>
                          ) : s === "pending" ? (
                            "بازگشت به صف"
                          ) : (
                            "رد نظر"
                          )}
                        </button>
                      ))}
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
