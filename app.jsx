import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  Heart,
  Phone,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Menu,
  MapPin,
  Refrigerator,
  WashingMachine,
  Layers,
  Tag,
} from "lucide-react";
const phone = "09101577732",
  tel = "tel:" + phone,
  fa = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]),
  cats = { side: "ساید بای ساید", wash: "ماشین لباسشویی" },
  brands = ["دوو", "اسنوا"];
const title = (p) => cats[p.category] + " " + p.brand + " " + p.name;
const price = (p) =>
  p.price ? fa(p.price.toLocaleString("en-US")) + " تومان" : "استعلام قیمت";
const logo = (
  <a href="/" className="logo" dir="ltr">
    <Layers size={34} strokeWidth={2.7} />
    stock<span>center</span>
  </a>
);
function Store({ products, settings: s }) {
  const [slide, S] = state(0),
    [modal, M] = state(
      products.find((p) => location.pathname === "/product/" + p.id),
    ),
    [query, Q] = state(""),
    [fav, F] = state(JSON.parse(localStorage.fav || "[]")),
    [menu, D] = state(false);
  const move = (d) => S((slide + d + 3) % 3);
  const like = (p) => (
    <button
      aria-label="علاقه‌مندی"
      onClick={() => {
        localStorage.fav = JSON.stringify(
          fav.includes(p.id) ? fav.filter((x) => x !== p.id) : fav.concat(p.id),
        );
        F(JSON.parse(localStorage.fav));
      }}
    >
      <Heart fill={fav.includes(p.id) ? "#2862ed" : "none"} size={21} />
    </button>
  );
  useEffect(() => {
    window.onkeydown = (e) => {
      if (e.key === "Escape") {
        M(null);
        D(false);
      }
    };
    document.body.style.overflow = modal ? "hidden" : "";
  }, [modal]);
  const groups = Object.keys(cats).flatMap((k) =>
    brands.map((b) => (
      <button
        key={k + b}
        onClick={() => {
          Q(cats[k] + " " + b);
          M("جستجوی محصولات");
          D(false);
        }}
      >
        {cats[k]} {b}
      </button>
    )),
  );
  const found = products.filter((p) =>
    modal === "علاقه‌مندی‌ها"
      ? fav.includes(p.id)
      : title(p).toLowerCase().includes(query.trim().toLowerCase()),
  );
  function Row({ k }) {
    const [index, I] = state(0),
      list = products.filter((p) => p.category === k),
      l = list.length;
    return (
      <section id={k}>
        <div className="heading">
          <h2>
            {k === "side" ? <Refrigerator /> : <WashingMachine />}
            {cats[k]}‌ها
          </h2>
          <div className="controls">
            <button
              onClick={() => {
                Q(cats[k]);
                M("جستجوی محصولات");
              }}
            >
              مشاهده همه <ArrowLeft size={17} />
            </button>
            {l > 1 && arrows((d) => I((index + d + l) % l))}
          </div>
        </div>
        <div className="grid" {...swipe((d) => I((index + d + l) % l))}>
          {!l
            ? "محصولی ثبت نشده"
            : list
                .slice(index)
                .concat(list.slice(0, index))
                .slice(0, 4)
                .map((p) => (
                  <article key={p.id}>
                    {like(p)}
                    <button onClick={() => M(p)}>
                      <img src={p.image} />
                      <strong>{title(p)}</strong>
                      <span>{price(p)}</span>
                    </button>
                  </article>
                ))}
        </div>
      </section>
    );
  }
  const arrows = (fn) => (
    <>
      <button className="circle" aria-label="قبلی" onClick={() => fn(-1)}>
        <ChevronRight />
      </button>
      <button className="circle" aria-label="بعدی" onClick={() => fn(1)}>
        <ChevronLeft />
      </button>
    </>
  );
  function swipe(fn) {
    let start;
    return {
      onTouchStart: (e) => (start = e.touches[0].clientX),
      onTouchEnd: (e) => {
        let dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 50) fn(Math.sign(dx));
      },
    };
  }
  const coords = s.coords?.split(",").map(Number),
    [lat, lon] = coords || [];
  return (
    <>
      <header>
        {logo}
        <nav>
          <a href="/">خانه</a>
          <button onClick={() => D(!menu)}>
            محصولات <ChevronDown size={16} />
          </button>
          <a href="#about">درباره ما</a>
          <a href="#contact">تماس با ما</a>
        </nav>
        <div className="actions">
          <button
            aria-label="جستجو"
            onClick={() => {
              Q("");
              M("جستجوی محصولات");
            }}
          >
            <Search />
          </button>
          <button aria-label="علاقه‌مندی‌ها" onClick={() => M("علاقه‌مندی‌ها")}>
            <Heart />
          </button>
          <a href={tel}>
            {fa(phone)}
            <Phone size={18} />
          </a>
          <button className="mobile" onClick={() => D(!menu)}>
            <Menu />
          </button>
        </div>
        {menu && (
          <aside onClick={() => D(false)}>
            {groups}
            <a href="#about">درباره ما</a>
            <a href="#contact">تماس با ما</a>
          </aside>
        )}
      </header>
      <main>
        <div className={"hero slide" + slide} {...swipe(move)}>
          <div className="scene" key={slide}>
            <div className="arch" />
            <div className="stage" />
            <img
              className="fridge"
              src={(slide === 1 && s.hero) || "/0.webp"}
            />
            {slide !== 1 && (
              <img className="washer" src={slide ? "/4.webp" : "/8.webp"} />
            )}
          </div>
          <div className="copy">
            {slide === 0 ? (
              <>
                <small>
                  <Tag size={17} />
                  لوازم خانگی استوک
                </small>
                <h1>
                  <em>۳۰ تا ۴۰ درصد</em>
                  <br />
                  پایین‌تر از قیمت نو
                </h1>
                <p>ساید بای ساید و لباسشویی از برندهای دوو و اسنوا</p>
                <a className="cta" href="#side">
                  مشاهده محصولات <ArrowLeft />
                </a>
              </>
            ) : slide === 1 ? (
              <>
                <small>DAEWOO</small>
                <h1>
                  ساید بای ساید دوو
                  <br />
                  <em>
                    مدل <bdi>10_30</bdi>
                  </em>
                </h1>
                <p>
                  {!s.hero && "تصویر نمونه · "}برای قیمت و موجودی تماس بگیرید
                </p>
                <a className="cta" href={tel}>
                  تماس با فروشگاه <Phone />
                </a>
              </>
            ) : (
              <>
                <h2>دسته‌بندی محصولات</h2>
                <div className="groups">{groups}</div>
              </>
            )}
          </div>
          <div className="slider">{arrows(move)}</div>
          <div className="dots">
            {[0, 1, 2].map((n) => (
              <button
                key={n}
                aria-label={"اسلاید " + n}
                className={n === slide ? "active" : ""}
                onClick={() => S(n)}
              />
            ))}
          </div>
        </div>
        <Row k="side" />
        <Row k="wash" />
        <section id="about">
          <h2>درباره استوک سنتر</h2>
          <p>
            {s.about ||
              "در استوک سنتر، ساید بای ساید و ماشین لباسشویی استوک دوو و اسنوا عرضه می‌کنیم. برای بررسی وضعیت ظاهری، مشخصات و قیمت روز هر دستگاه با ما تماس بگیرید."}
          </p>
        </section>
        <section id="contact">
          <div>
            <h2>تماس با ما</h2>
            <a href={tel}>
              <Phone />
              {fa(phone)}
            </a>
            <p>
              <MapPin />{" "}
              {s.address || "برای دریافت آدرس مراجعه حضوری تماس بگیرید."}
            </p>
          </div>
          {Number.isFinite(lat) && Number.isFinite(lon) && (
            <iframe
              title="نقشه فروشگاه"
              src={
                "https://www.openstreetmap.org/export/embed.html?bbox=" +
                [lon - 0.005, lat - 0.004, lon + 0.005, lat + 0.004].join(",") +
                "&layer=mapnik&marker=" +
                lat +
                "," +
                lon
              }
            />
          )}
        </section>
        <footer>
          {logo}
          <a href="/admin">مدیریت فروشگاه</a>
        </footer>
      </main>
      <div className="float">
        <a
          aria-label="اینستاگرام"
          href={
            s.instagram
              ? "https://www.instagram.com/" +
                s.instagram.replace("@", "") +
                "/"
              : "#contact"
          }
          onClick={() => !s.instagram && M("اینستاگرام")}
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r=".5" />
          </svg>
        </a>
        <a href={tel} aria-label="تماس">
          <Phone />
        </a>
      </div>
      {modal && (
        <div className="overlay" onClick={() => M(null)}>
          <div className="panel" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => M(null)}>
              <X />
            </button>
            {modal.id ? (
              <>
                <img src={modal.image} />
                <h3>{title(modal)}</h3>
                <p>{modal.description}</p>
                {modal.sample && <p>محصول نمونه · موجودی تأیید نشده</p>}
                <h3>{price(modal)}</h3>
                <a href={tel} className="cta">
                  تماس برای خرید {fa(phone)}
                </a>
              </>
            ) : modal === "اینستاگرام" ? (
              <p>آیدی اینستاگرام هنوز ثبت نشده است.</p>
            ) : (
              <>
                <h2>{modal}</h2>
                {modal !== "علاقه‌مندی‌ها" && (
                  <input
                    autoFocus
                    value={query}
                    placeholder="نام، مدل یا برند"
                    onChange={(e) => Q(e.target.value)}
                  />
                )}
                {!found.length && <p>محصولی پیدا نشد</p>}
                {found.map((p) => (
                  <button className="result" key={p.id} onClick={() => M(p)}>
                    <img src={p.image} />
                    {title(p)}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
function Admin() {
  const [key, K] = state(""),
    [data, D] = state(),
    [item, P] = state(),
    [msg, T] = state("");
  async function send(action, item) {
    try {
      let r = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify({ action, item }),
      });
      if (!r.ok)
        return T(
          r.status === 401
            ? "رمز اشتباه است"
            : "اطلاعات یا حجم عکس را بررسی کنید",
        );
      D(await r.json());
      P(null);
      T(action === "login" ? "" : "ذخیره شد");
    } catch {
      T("خطای ارتباط");
    }
  }
  return (
    <main className="admin">
      {logo}
      <h2>مدیریت فروشگاه</h2>
      <strong>{msg}</strong>
      {!data ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send("login");
          }}
        >
          <input
            required
            placeholder="رمز مدیریت"
            type="password"
            onChange={(e) => K(e.target.value)}
          />
          <button>ورود</button>
        </form>
      ) : item ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send("save", item);
          }}
        >
          {[
            ["name", "نام مدل"],
            ["price", "قیمت به تومان (صفر برای استعلام)"],
            ["description", "توضیحات"],
            ["image", "لینک HTTPS عکس یا انتخاب فایل زیر"],
          ].map(([k, label]) => (
            <label key={k}>
              {label}
              <input
                required={k !== "description"}
                type={k === "price" ? "number" : "text"}
                value={item[k] || (k === "price" ? 0 : "")}
                onChange={(e) =>
                  P({
                    ...item,
                    [k]: k === "price" ? +e.target.value : e.target.value,
                  })
                }
              />
            </label>
          ))}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const f = e.target.files[0];
              if (!f) return;
              if (f.size > 3000000) return T("حداکثر ۳ مگابایت");
              const r = new FileReader();
              r.onload = () => P({ ...item, image: r.result });
              r.readAsDataURL(f);
            }}
          />
          <select
            value={item.brand}
            onChange={(e) => P({ ...item, brand: e.target.value })}
          >
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <select
            value={item.category}
            onChange={(e) => P({ ...item, category: e.target.value })}
          >
            {Object.keys(cats).map((k) => (
              <option key={k} value={k}>
                {cats[k]}
              </option>
            ))}
          </select>
          <label>
            <input
              type="checkbox"
              checked={!!item.sample}
              onChange={(e) => P({ ...item, sample: e.target.checked })}
            />{" "}
            محصول نمونه
          </label>
          <button>ذخیره محصول</button>
          <button type="button" onClick={() => P(null)}>
            لغو
          </button>
        </form>
      ) : (
        <>
          <button
            onClick={() => P({ category: "side", brand: "دوو", price: 0 })}
          >
            افزودن محصول
          </button>
          {data.products.map((p) => (
            <div className="result" key={p.id}>
              <img src={p.image} />
              {title(p)}
              <button onClick={() => P(p)}>ویرایش</button>
              <button onClick={() => confirm("حذف شود؟") && send("delete", p)}>
                حذف
              </button>
            </div>
          ))}
          <h3>تنظیمات فروشگاه</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send("settings", Object.fromEntries(new FormData(e.target)));
            }}
          >
            {Object.entries({
              address: "آدرس",
              coords: "عرض و طول جغرافیایی مانند 35.7,51.4",
              instagram: "آیدی اینستاگرام",
              hero: "لینک عکس مدل 10_30",
              about: "درباره ما",
            }).map(([k, v]) => (
              <label key={k}>
                {v}
                <input name={k} defaultValue={data.settings[k]} />
              </label>
            ))}
            <button>ذخیره تنظیمات</button>
          </form>
          <button onClick={() => location.reload()}>خروج</button>
        </>
      )}
    </main>
  );
}
const root = createRoot(document.querySelector("#root"));
if (location.pathname.startsWith("/admin")) root.render(<Admin />);
else
  fetch("/api/store")
    .then((r) => r.json())
    .then((d) => root.render(<Store {...d} />));
