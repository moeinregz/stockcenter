const fs = require("node:fs");
const { MongoClient } = require("mongodb");
async function openStore(seed) {
  const uri = process.env.MONGODB_URI;
  if (!uri && process.env.NODE_ENV === "production")
    throw Error("Missing MONGODB_URI");
  if (!uri) {
    const file = process.env.DB_FILE || "store.json";
    let data = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : seed;
    return {
      read: () => data,
      save(action, item) {
        const next = structuredClone(data);
        if (action === "settings") next.settings = item;
        else if (action === "delete")
          next.products = next.products.filter((p) => p.id !== item.id);
        else if (action === "create") next.products.unshift(item);
        else
          next.products = next.products.map((p) =>
            p.id === item.id ? item : p,
          );
        fs.writeFileSync(file + ".tmp", JSON.stringify(next));
        fs.renameSync(file + ".tmp", file);
        data = next;
      },
    };
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "stockcenter");
  const products = db.collection("products"),
    settings = db.collection("settings");
  const config = { _id: "store" };
  await db.command({ ping: 1 });
  if (!(await settings.findOne(config))) {
    if (!(await products.findOne({}))) {
      await products.bulkWrite(
        seed.products.map((p, i) => ({
          updateOne: {
            filter: { _id: p.id },
            update: { $setOnInsert: { product: p, created: -i } },
            upsert: true,
          },
        })),
      );
    }
    await settings.updateOne(
      config,
      { $setOnInsert: { value: seed.settings } },
      { upsert: true },
    );
  }
  return {
    async read() {
      const [docs, info] = await Promise.all([
        products.find().sort({ created: -1, _id: 1 }).toArray(),
        settings.findOne(config),
      ]);
      return { products: docs.map((d) => d.product), settings: info.value };
    },
    async save(action, item) {
      if (action === "settings")
        await settings.updateOne(config, { $set: { value: item } });
      else if (action === "delete") await products.deleteOne({ _id: item.id });
      else if (action === "create")
        await products.insertOne({
          _id: item.id,
          product: item,
          created: Date.now(),
        });
      else
        await products.updateOne({ _id: item.id }, { $set: { product: item } });
    },
    close: () => client.close(),
  };
}
module.exports = openStore;
