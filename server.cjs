const express = require("express"),
  fs = require("fs"),
  crypto = require("crypto");
if (require.main === module && fs.existsSync(".env")) process.loadEnvFile();
const app = express();
let store;
if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) {
  console.error("Set ADMIN_PASSWORD");
  process.exit(1);
}
const key =
  process.env.ADMIN_PASSWORD || crypto.randomBytes(18).toString("hex");
if (!process.env.ADMIN_PASSWORD) console.log("Temporary admin password:", key);
const seed = {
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
app.get("/api/store", async (req, res) => res.json(await store.read()));
app.get("/api/catalog/:channel", async (req, res) => {
  if (!["torob", "basalam", "digikala"].includes(req.params.channel))
    return res.sendStatus(404);
  const base = process.env.BASE_URL || "http://localhost:3000";
  res.json(
    (await store.read()).products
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
app.post("/api/admin", async (req, res) => {
  if (
    !crypto.timingSafeEqual(
      hash(req.get("Authorization") || ""),
      hash("Bearer " + key),
    )
  )
    return res.sendStatus(401);
  const { action, item = {} } = req.body;
  if (
    !item ||
    typeof item !== "object" ||
    Array.isArray(item) ||
    (item.id !== undefined && typeof item.id !== "string")
  )
    return res.sendStatus(400);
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
    await store.save(item.id ? "update" : "create", p);
  } else if (action === "settings" || (action === "delete" && item.id))
    await store.save(action, item);
  res.json(await store.read());
});
app.use((err, req, res, next) =>
  res.sendStatus(err.status === 413 ? 413 : err.status === 400 ? 400 : 503),
);
app.get(["/admin", "/product/:id"], (req, res) =>
  res.sendFile(__dirname + "/public/index.html"),
);
module.exports = require("./storage.cjs")(seed).then((db) => {
  store = db;
  const server = app.listen(process.env.PORT || 3000, "0.0.0.0");
  console.log(
    process.env.MONGODB_URI ? "MongoDB connected" : "Local file storage",
  );
  process.once("SIGTERM", () => server.close(() => store.close?.()));
  return server;
});
if (require.main === module)
  module.exports.catch(() => {
    console.error(
      "Storage startup failed. Check MONGODB_URI, MONGODB_DB, credentials and network access.",
    );
    process.exit(1);
  });
