const express = require("express"),
  fs = require("fs"),
  crypto = require("crypto");
const app = express(),
  file = process.env.DB_FILE || "store.json";
const key =
  process.env.ADMIN_PASSWORD || crypto.randomBytes(18).toString("hex");
if (!process.env.ADMIN_PASSWORD) console.log("Temporary admin password:", key);
let data = fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file))
  : {
      settings: {},
      products: [0, 10, 2, 1, 8, 12, 4, 5].map((n, i) => ({
        id: String(n),
        image: "/" + n + ".webp",
        category: i < 4 ? "side" : "wash",
        brand: i === 1 || i === 5 ? "اسنوا" : "دوو",
        name: [
          "سینسان دو درب",
          "آوان S1DI-M200",
          "سینسان سه درب",
          "سینسان بدون هوم‌بار",
          "شیم پلاس",
          "SNW-9050",
          "پالی ۹ کیلویی",
          "هانبوک",
        ][i],
        price: 0,
        sample: true,
      })),
    };
app.use(express.json({ limit: "5mb" }), express.static("public"));
app.get("/api/store", (req, res) => res.json(data));
app.get("/api/catalog/:channel", (req, res) => {
  if (!["torob", "basalam", "digikala"].includes(req.params.channel))
    return res.sendStatus(404);
  const base = process.env.BASE_URL || "http://localhost:3000";
  res.json(
    data.products
      .filter((p) => !p.sample)
      .map((p) => ({
        ...p,
        price_rial: p.price * 10,
        url: base + "/product/" + p.id,
        image: p.image.startsWith("/") ? base + p.image : p.image,
      })),
  );
});
const hash = (s) => crypto.createHash("sha256").update(s).digest();
app.post("/api/admin", (req, res) => {
  if (
    !crypto.timingSafeEqual(
      hash(req.get("Authorization") || ""),
      hash("Bearer " + key),
    )
  )
    return res.sendStatus(401);
  const { action, item = {} } = req.body;
  const next = structuredClone(data);
  if (action === "save") {
    if (
      !item.name?.trim() ||
      !["side", "wash"].includes(item.category) ||
      !["دوو", "اسنوا"].includes(item.brand) ||
      !Number.isSafeInteger(item.price) ||
      item.price < 0 ||
      !/^https:\/\/|^\/[\w.-]+\.webp$|^data:image\/(png|jpeg|webp);base64,/.test(
        item.image,
      )
    )
      return res.sendStatus(400);
    const p = { ...item, id: item.id || crypto.randomUUID() };
    if (item.id)
      next.products = next.products.map((x) => (x.id === p.id ? p : x));
    else next.products.unshift(p);
  } else if (action === "delete")
    next.products = next.products.filter((x) => x.id !== item.id);
  else if (action === "settings") next.settings = item;
  else return res.json(data);
  fs.writeFileSync(file + ".tmp", JSON.stringify(next));
  fs.renameSync(file + ".tmp", file);
  data = next;
  res.json(data);
});
app.get(["/admin", "/product/:id"], (req, res) =>
  res.sendFile(__dirname + "/public/index.html"),
);
app.listen(process.env.PORT || 3000, "0.0.0.0");
