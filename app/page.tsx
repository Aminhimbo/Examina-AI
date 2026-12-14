"use client";
import { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Bookmark,
  KeyRound,
  MessageSquareText,
  Plus,
  Minus,
  SlidersHorizontal,
  Files,
  FileText,
  Image as Photo,
  TextAlignStart,
  CloudUpload,
  Sparkles,
  X,
  Star,
  Check,
  Trash2,
  ChevronDown,
  PenLine,
  CheckCircle2,
  FolderOpen,
  ArrowRight,
} from "lucide-react";
import { material } from "./media";
const fa = (n: number) => n.toLocaleString("fa-IR");
async function api(action: string, data: any = {}) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
  const result: any = await res.json().catch(() => {
    throw Error("پاسخ سرور معتبر نیست (" + res.status + ").");
  });
  if (!res.ok) throw Error(result.error || "خطا در اتصال");
  return result;
}
export default function Home() {
  const [page, P] = useState("build"),
    [modal, M] = useState(""),
    [tab, T] = useState(0),
    [file, F] = useState<File>(),
    [source, S] = useState(""),
    [drag, D] = useState(false),
    [count, C] = useState(10),
    [level, L] = useState("متوسط"),
    [kind, K] = useState("چهارگزینه‌ای");
  const [saved, B] = useState<any[]>([]),
    [quiz, Q] = useState<any>(),
    [answers, A] = useState<any>({}),
    [done, E] = useState(false);
  const [list, R] = useState<any[]>([]),
    [stars, V] = useState(0),
    [message, G] = useState(""),
    [busy, W] = useState(false),
    [err, J] = useState("");
  const [hover, setHover] = useState(0),
    [pulse, setPulse] = useState(0),
    [note, setNote] = useState("");
  const [key, Y] = useState(""),
    [model, N] = useState("gpt-4o-mini"),
    [success, Z] = useState(""),
    input = useRef<HTMLInputElement>(null);
  function open(m = "") {
    M(m);
    J("");
    Z("");
    V(0);
    setHover(0);
    setNote("");
  }
  function go(p: string) {
    P(p);
    open();
    window.scrollTo(0, 0);
  }
  async function run(fn: () => Promise<void>) {
    if (busy) return;
    W(true);
    J("");
    Z("");
    try {
      await fn();
    } catch (e: any) {
      J(e.message || "دوباره تلاش کنید.");
    } finally {
      W(false);
    }
  }
  async function refresh() {
    R((await api("public")).list);
  }
  useEffect(() => {
    B(JSON.parse(localStorage.examina || "[]"));
    Y(sessionStorage.examKey || "");
    N(localStorage.examModel || "gpt-4o-mini");
    refresh().catch(() => J("بارگذاری نظرات ناموفق بود."));
  }, []);
  function pick(f?: File) {
    D(false);
    if (!f) return;
    if (
      (tab === 0
        ? f.type !== "application/pdf"
        : !["image/png", "image/jpeg", "image/webp"].includes(f.type)) ||
      f.size > 10485760
    ) {
      J("نوع فایل یا حجم آن مجاز نیست.");
      return;
    }
    F(f);
    J("");
  }
  function start(q: any) {
    Q(q);
    A({});
    E(false);
    go("quiz");
  }
  function save(arr: any[]) {
    localStorage.examina = JSON.stringify(arr);
    B(arr);
  }
  function make() {
    if (!key) {
      open("key");
      return;
    }
    run(async () => {
      if (tab !== 2 && !file) throw Error("ابتدا فایل را انتخاب کنید.");
      if (tab === 2 && !source.trim()) throw Error("متن درس را وارد کنید.");
      const data = tab === 2 ? { source, images: [] } : await material(file!);
      if (data.source.length > 60000)
        throw Error("متن بیش از ۶۰ هزار نویسه است. فایل کوچک‌تری انتخاب کنید.");
      const q = {
        ...(await api("quiz", { ...data, key, model, count, kind, level })),
        id: Date.now(),
        level,
      };
      save([q, ...saved]);
      start(q);
    });
  }
  function comments() {
    if (page !== "build") P("build");
    open();
    setTimeout(
      () =>
        document
          .getElementById("comments")
          ?.scrollIntoView({ behavior: "smooth" }),
      60,
    );
  }
  function feedback() {
    open("review");
  }
  function review(r: any) {
    return (
      <article key={r.id}>
        <div className="row wrap">
          <b>{r.name}</b>
          <span className="gold" dir="ltr" aria-label={fa(r.stars) + " ستاره"}>
            {"★".repeat(r.stars)}
            <span className="dim">{"☆".repeat(5 - r.stars)}</span>
          </span>
          <small>{new Date(r.created).toLocaleDateString("fa-IR")}</small>
        </div>
        {r.body ? <p dir="auto">{r.body}</p> : <small>فقط امتیاز</small>}
      </article>
    );
  }
  const alert = (
    <>
      {err && (
        <div role="alert" className="error">
          {err}
        </div>
      )}
      {success && <div className="success">{success}</div>}
    </>
  );
  const primary = (text: string) => (
    <button className="blue wide" disabled={busy}>
      {busy ? "در حال پردازش…" : text}
    </button>
  );
  const fields = () => (
    <>
      <label>
        شناسهٔ مدل
        <input dir="ltr" required name="model" defaultValue={model} />
      </label>
      <label>
        کلید API اول‌ای‌آی
        <input
          dir="ltr"
          type="password"
          autoComplete="off"
          name="key"
          required
          defaultValue={key}
          placeholder={"sk-..."}
        />
      </label>
    </>
  );
  return (
    <>
      <header>
        <div className="shell bar">
          <button className="brand" dir="ltr" onClick={() => go("build")}>
            <img src="/favicon.svg" width="36" alt="" />
            Examina
          </button>
          <nav>
            {[
              ["build", "آزمون‌ساز", BookOpen],
              ["saved", "آزمون‌های من", Bookmark],
              ["reviews", "نظرات", MessageSquareText],
            ].map(([p, title, I]: any) => (
              <button
                key={p}
                className={page === p ? "active" : ""}
                onClick={() => (p === "reviews" ? comments() : go(p))}
              >
                <I />
                {title}
              </button>
            ))}
          </nav>
          <div className="row actions">
            <button className="outline" onClick={() => open("key")}>
              <KeyRound />
              تنظیمات API
            </button>
          </div>
        </div>
      </header>
      <main key={page} className="shell">
        {!modal && alert}
        {page === "build" && (
          <>
            <div className="hero">
              <div>
                <h1>
                  آزمون‌ساز <em>هوشمند</em>
                </h1>
                <p>از جزوه، عکس یا متن درس‌تان آزمون اختصاصی بسازید.</p>
              </div>
              <img src="/study.svg" alt="" />
            </div>
            <div className="grid">
              <section className="source">
                <h2>
                  <i>
                    <Files />
                  </i>
                  محتوای آموزشی
                </h2>
                <div className="tabs">
                  {[FileText, Photo, TextAlignStart].map((I, i) => (
                    <button
                      key={i}
                      className={tab === i ? "chosen" : ""}
                      onClick={() => {
                        if (tab !== i) {
                          T(i);
                          F(undefined);
                          J("");
                        }
                      }}
                    >
                      <I />
                      {["فایل PDF", "تصویر", "متن"][i]}
                    </button>
                  ))}
                </div>
                {tab === 2 ? (
                  <textarea
                    className="lesson"
                    maxLength={60000}
                    value={source}
                    onChange={(e) => S(e.target.value)}
                    placeholder="متن درس یا جزوه را اینجا وارد کنید…"
                    dir="auto"
                  />
                ) : (
                  <div
                    key={tab}
                    className={"drop " + (drag ? "drag" : "")}
                    onDragOver={(e) => {
                      e.preventDefault();
                      D(true);
                    }}
                    onDragLeave={() => D(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      pick(e.dataTransfer.files[0]);
                    }}
                    onClick={() => input.current?.click()}
                  >
                    <input
                      hidden
                      onClick={(e) => e.stopPropagation()}
                      ref={input}
                      type="file"
                      accept={
                        tab
                          ? "image/png,image/jpeg,image/webp"
                          : "application/pdf"
                      }
                      onChange={(e) => {
                        pick(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                    {file ? (
                      <>
                        <CheckCircle2 className="uploaded" />
                        <b dir="auto">{file.name}</b>
                        <small>{(file.size / 1048576).toFixed(2)} MB</small>
                        <button
                          className="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            F(undefined);
                          }}
                        >
                          <Trash2 />
                          حذف فایل
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="cloud">
                          <CloudUpload />
                        </div>
                        <b>{tab ? "تصویر" : "فایل PDF"} را اینجا رها کنید</b>
                        <small>
                          {tab ? "JPG، PNG یا WebP" : "فرمت PDF"} تا حجم ۱۰
                          مگابایت
                        </small>
                        <button className="outline">
                          <FolderOpen />
                          انتخاب {tab ? "تصویر" : "فایل"}
                        </button>
                      </>
                    )}
                  </div>
                )}
              </section>
              <section className="settings">
                <h2>
                  <i>
                    <SlidersHorizontal />
                  </i>
                  تنظیمات آزمون
                </h2>
                <div className="between">
                  <strong>تعداد سؤالات</strong>
                  <div className="step" dir="ltr">
                    <button
                      aria-label="کمتر"
                      disabled={count === 1}
                      onClick={() => C(count - 1)}
                    >
                      <Minus />
                    </button>
                    <b>{fa(count)}</b>
                    <button
                      aria-label="بیشتر"
                      disabled={count === 20}
                      onClick={() => C(count + 1)}
                    >
                      <Plus />
                    </button>
                  </div>
                </div>
                <label>
                  نوع سؤال
                  <div className="select">
                    <select value={kind} onChange={(e) => K(e.target.value)}>
                      <option>چهارگزینه‌ای</option>
                      <option>پاسخ کوتاه</option>
                    </select>
                    <ChevronDown />
                  </div>
                </label>
                <div>
                  <strong>سطح دشواری</strong>
                  <div className="levels">
                    {["آسان", "متوسط", "سخت"].map((s, n) => (
                      <button
                        key={s}
                        className={level === s ? "chosen" : ""}
                        onClick={() => L(s)}
                      >
                        <span aria-hidden className={"signal level" + n}>
                          <u />
                          <u />
                          <u />
                        </span>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button className="blue wide" disabled={busy} onClick={make}>
                  <Sparkles />
                  {busy ? "در حال پردازش…" : "ساخت آزمون"}
                </button>
              </section>
            </div>
            <section id="comments">
              <div className="between">
                <h2>
                  <i>
                    <MessageSquareText />
                  </i>
                  نظرات کاربران <small>({fa(list.length)})</small>
                </h2>
                <button className="outline" onClick={feedback}>
                  <PenLine />
                  توضیح تجربه
                </button>
              </div>
              {list.length ? (
                list.map((r) => review(r))
              ) : (
                <p className="empty">
                  اولین نفری باشید که تجربه‌اش را از آزمون‌ساز می‌نویسد.
                </p>
              )}
            </section>
          </>
        )}
        {page === "saved" && (
          <section>
            <div className="between">
              <h2>
                <Bookmark />
                آزمون‌های من
              </h2>
              <button className="outline" onClick={() => go("build")}>
                <Plus />
                آزمون جدید
              </button>
            </div>
            <p>آزمون‌ها در همین مرورگر ذخیره می‌شوند.</p>
            {!saved.length && <p className="empty">هنوز آزمونی نساخته‌اید.</p>}
            {saved.map((q) => (
              <article className="between" key={q.id}>
                <div>
                  <b>{q.title}</b>
                  <p>
                    {fa(q.questions.length)} سؤال · {q.level} ·{" "}
                    {new Date(q.id).toLocaleDateString("fa-IR")}
                  </p>
                </div>
                <div className="row">
                  <button className="outline" onClick={() => start(q)}>
                    شروع
                  </button>
                  <button
                    aria-label="حذف"
                    onClick={() => {
                      if (confirm("آزمون حذف شود؟"))
                        save(saved.filter((x) => x.id !== q.id));
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
        {page === "quiz" && (
          <section>
            <button onClick={() => go("build")}>
              <ArrowRight />
              بازگشت
            </button>
            <h1>{quiz.title}</h1>
            {done && (
              <h2>
                {quiz.mc
                  ? "پاسخ درست " +
                    fa(
                      quiz.questions.filter(
                        (x: any, i: number) => answers[i] === x.answer,
                      ).length,
                    ) +
                    " از " +
                    fa(quiz.questions.length)
                  : "پاسخ‌هایتان را با پاسخ نمونه مقایسه کنید."}
              </h2>
            )}
            {quiz.questions.map((x: any, i: number) => (
              <article key={i}>
                <b>
                  {fa(i + 1)}. {x.q}
                </b>
                {quiz.mc ? (
                  x.options.map((s: string, j: number) => (
                    <button
                      key={j}
                      disabled={done}
                      className={
                        "option " +
                        (answers[i] === j ? "chosen " : "") +
                        (done && x.answer === j
                          ? "success"
                          : done && answers[i] === j
                            ? "error"
                            : "")
                      }
                      onClick={() => A({ ...answers, [i]: j })}
                    >
                      {s}
                      {done && x.answer === j && <Check />}
                    </button>
                  ))
                ) : (
                  <textarea
                    disabled={done}
                    value={answers[i] || ""}
                    onChange={(e) => A({ ...answers, [i]: e.target.value })}
                  />
                )}
                {done && (
                  <p>
                    {!quiz.mc && <b>پاسخ نمونه‌ — {x.answer} </b>}
                    {x.why}
                  </p>
                )}
              </article>
            ))}
            <div className="row">
              <button
                className="blue"
                onClick={() => {
                  if (done) start(quiz);
                  else {
                    E(true);
                    window.scrollTo(0, 0);
                  }
                }}
              >
                {done ? "تلاش دوباره" : "پایان و بررسی آزمون"}
              </button>
              {done && (
                <button className="outline" onClick={feedback}>
                  توضیح تجربه
                </button>
              )}
            </div>
          </section>
        )}
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (!busy && e.target === e.currentTarget) open();
          }}
        >
          <section key={modal} role="dialog" aria-modal="true">
            <div className="between">
              <h2>
                {modal === "key" ? (
                  <>
                    <KeyRound />
                    تنظیمات API
                  </>
                ) : modal === "review" ? (
                  "توضیح تجربه"
                ) : (
                  "ممنون از بازخورد شما"
                )}
              </h2>
              <button aria-label="بستن" disabled={busy} onClick={() => open()}>
                <X />
              </button>
            </div>
            {alert}
            {modal === "key" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget),
                    k = String(f.get("key")).trim(),
                    m = String(f.get("model")).trim();
                  run(async () => {
                    await api("test", { key: k, model: m });
                    sessionStorage.examKey = k;
                    localStorage.examModel = m;
                    Y(k);
                    N(m);
                    open();
                    Z("اتصال برقرار شد. حالا می‌توانید آزمون بسازید.");
                  });
                }}
              >
                <p>
                  کلید شخصی ساخت آزمون فقط تا بستن تب نگه داشته می‌شود. محتوا
                  برای ساخت سؤال به AvalAI ارسال می‌شود. برای تصویر و اسکن، مدل
                  بینایی انتخاب کنید.
                </p>
                <small dir="ltr">
                  AvalAI · api.avalai.org / api.avalai.ir / api.avalapis.ir
                </small>
                {fields()}
                {primary("تست اتصال و ذخیره")}
                {key && (
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem("examKey");
                      Y("");
                      open();
                    }}
                  >
                    حذف کلید
                  </button>
                )}
              </form>
            )}
            {modal === "review" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!stars) {
                    J("لطفاً از یک تا پنج ستاره انتخاب کنید.");
                    return;
                  }
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  run(async () => {
                    const r = await api("review", { ...data, stars });
                    G(
                      r.status === "published"
                        ? "بازخورد شما منتشر شد."
                        : "بازخورد شما ثبت شد و در انتظار تأیید مدیر است.",
                    );
                    open("thanks");
                    await refresh();
                  });
                }}
              >
                <div className="rating">
                  <b>تجربه‌تان چطور بود؟</b>
                  <div
                    className="row"
                    dir="ltr"
                    onMouseLeave={() => setHover(0)}
                  >
                    {[1, 2, 3, 4, 5].map((i) => (
                      <button
                        type="button"
                        className={"star s" + i}
                        aria-label={fa(i) + " ستاره"}
                        aria-pressed={stars === i}
                        key={i}
                        onMouseEnter={() => setHover(i)}
                        onClick={() => {
                          V(i);
                          setHover(0);
                          setPulse((x) => x + 1);
                          J("");
                        }}
                      >
                        <span
                          key={stars === i ? pulse : 0}
                          className={stars === i ? "pop" : ""}
                        >
                          <Star
                            fill={(hover || stars) >= i ? "#ffbd32" : "#fff"}
                            color={
                              (hover || stars) >= i ? "#ed9f13" : "#9ba6be"
                            }
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                  <div
                    aria-live="polite"
                    className="caption"
                    key={hover || stars}
                  >
                    {
                      [
                        "امتیازتان را انتخاب کنید",
                        "خیلی ضعیف",
                        "ضعیف",
                        "متوسط",
                        "خوب",
                        "عالی",
                      ][hover || stars]
                    }
                    {(hover || stars) > 0
                      ? " · " + fa(hover || stars) + " از ۵"
                      : ""}
                  </div>
                </div>
                <label>
                  توضیح تجربه (اختیاری)
                  <textarea
                    name="body"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={1200}
                    placeholder="اگر دوست دارید، از تجربه‌تان بنویسید…"
                  />
                </label>
                {note.trim() && (
                  <label>
                    نام (اختیاری)
                    <input name="name" maxLength={45} />
                  </label>
                )}
                <small>
                  {note.trim()
                    ? "متن برای تحلیل به AvalAI ارسال می‌شود. نظر مثبت بلافاصله منتشر می‌شود و بقیه را مدیر بررسی می‌کند."
                    : "امتیاز بدون متن ناشناس است. ۴ و ۵ ستاره بلافاصله منتشر می‌شوند و امتیازهای پایین‌تر را مدیر بررسی می‌کند."}
                </small>
                {primary("ارسال امتیاز")}
              </form>
            )}
            {modal === "thanks" && (
              <div className="empty">
                <CheckCircle2 className="uploaded" />
                <p>{message}</p>
                <button className="blue" onClick={() => open()}>
                  تمام
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
