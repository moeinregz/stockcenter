delete process.env.MONGODB_URI;
process.env.NODE_ENV = "test";
process.env.DB_FILE = "store.json.test" + Date.now();
process.env.ADMIN_PASSWORD = "test_password";
process.env.PORT = 3099;
const ready = require("./server.cjs");
const assert = require("node:assert");
async function api(action, item, key = "test_password") {
  let r = await fetch("http://localhost:3099/api/admin", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + key,
      "content-type": "application/json",
    },
    body: JSON.stringify({ action, item }),
  });
  return r.ok ? (await r.json()).products : r.status;
}
(async () => {
  await ready;
  assert.equal(await api("login", {}, "wrong"), 401);
  let p = (
    await api("save", {
      name: "test",
      price: 1,
      category: "side",
      brand: "دوو",
      image: "/0.webp",
    })
  )[0];
  assert.equal(p.name, "test");
  assert.equal((await api("save", { ...p, price: 4 }))[0].price, 4);
  for (let c of ["torob", "basalam", "digikala"])
    assert.equal(
      (await (await fetch("http://localhost:3099/api/catalog/" + c)).json())[0]
        .price_rial,
      40,
    );
  assert.equal((await api("delete", p)).length, 8);
  require("fs").unlinkSync(process.env.DB_FILE);
  console.log("passed");
  process.exit();
})();
