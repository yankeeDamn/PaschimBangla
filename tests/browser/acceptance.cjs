const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { chromium } = require("playwright-core");
const { Pool } = require("pg");

async function main() {
  const database = new URL(process.env.DATABASE_URL);
  assert.equal(database.hostname, "localhost");
  assert.equal(database.pathname, "/acceptance");
  const pool = new Pool({ connectionString: database.href });
  const browser = await chromium.launch({channel:"chrome",headless:true});
  const origin = "http://localhost:3000";
  const context = opts => browser.newContext({baseURL:origin,...opts});
  const signIn = async (page, email, password, dest) => {
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.locator('input[name="password"]').fill(password);
    await page.getByRole("button",{name:"Sign in",exact:true}).click();
    await page.waitForURL(origin+dest);
  };
  try {
    const citizen = await context({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page = await citizen.newPage();
    const anonymous = await citizen.request.get("/api/chamber/logs");
    assert.equal(anonymous.status(),401);
    await signIn(page,"citizen@banglatrack.in",process.env.SEED_CUSTOMER_PASSWORD,"/dashboard");
    assert.ok(await page.getByText("Selected district",{exact:true}).first().isVisible());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    const citizenCaseId = "browser-" + randomUUID();
    const citizenCasePayload = { cases: [{ id: citizenCaseId, issue: 0, title: "Road repair · Suri", reference: "BT-CI-CASE", followUp: "2027-01-10", status: 1 }] };
    const ownCasesBefore = await citizen.request.get("/api/citizen/cases");
    assert.equal(ownCasesBefore.status(), 200);
    assert.deepEqual(await ownCasesBefore.json(), []);
    const ownCaseSave = await citizen.request.post("/api/citizen/cases", { data: citizenCasePayload });
    assert.equal(ownCaseSave.status(), 200);
    assert.ok((await ownCaseSave.json()).some(item => item.id === citizenCaseId));
    await page.goto("/citizen");
    await page.getByRole("link", { name: "My account" }).waitFor();
    await page.getByRole("button", { name: "Cases", exact: true }).click();
    await page.getByText("Road repair · Suri", { exact: true }).waitFor();
    const cookie=(await citizen.cookies()).find(c=>c.name==="banglatrack_session");
    assert.ok(cookie && cookie.httpOnly && cookie.secure && cookie.sameSite==="Lax");
    const {rows:[user]}=await pool.query("select id from users where email=$1",["citizen@banglatrack.in"]);
    const {rows:[tracker]}=await pool.query(
      "insert into customer_trackers(user_id,district_id,category,reference_number,title,filed_date) select $1,id,'RTI','CI-PRIVATE','পানীয় জলের নথি',current_date from districts where slug='birbhum' returning id",[user.id]);
    const preview = await page.goto("/drafts/tracker/"+tracker.id);
    assert.equal(preview.status(),200);
    await page.getByRole("heading",{name:/Citizen document centre/}).waitFor();
    for(const kind of ["RTI","ESCALATION"]){
      await page.getByRole("combobox",{name:"Document",exact:true}).selectOption(kind);
      await page.getByRole("button",{name:"Include tracker reference in draft"}).click();
      await page.waitForFunction(()=>document.querySelector("article")?.textContent.includes("CI-PRIVATE"));
      assert.match(await page.locator("article").innerText(),/[\u0980-\u09ff]/);
      await page.getByRole("checkbox").check();
      assert.ok(await page.getByRole("button",{name:"Print / Save as PDF"}).isEnabled());
      const pdf=await page.pdf();
      assert.equal(pdf.subarray(0,5).toString(),"%PDF-");
    }
    const order=randomUUID();
    const payment=await citizen.request.post("/api/billing",{data:{id:order,phone:"9876543210",product:"DOCUMENT_PACK",trackerId:tracker.id,documentKind:"RTI",draft:"Private CI draft",language:"BILINGUAL"}});
    assert.equal(payment.status(),503); // No merchant credentials in CI.
    const {rows:pendingRows}=await pool.query("select id from platform_purchases where id=$1",[order]);
    assert.equal(pendingRows.length,0); // Reject before creating an orphan pending purchase.
    await page.goto("/purchases");
    assert.ok(await page.getByText("No sandbox purchases yet.",{exact:true}).isVisible());
    assert.equal((await citizen.request.post("/api/consultations",{data:{}})).status(),403);
    assert.equal((await citizen.request.get("/api/chamber/logs")).status(),403);
    const other=await context();
    const account=await other.request.post("/api/auth/register",{data:{name:"Acceptance Advocate",email:"reviewer@example.invalid",password:"Private-fixture-password-123"}});
    assert.equal(account.status(),201);
    const foreignCases = await other.request.get("/api/citizen/cases");
    assert.equal(foreignCases.status(), 200);
    assert.deepEqual(await foreignCases.json(), []);
    const foreignDelete = await other.request.delete("/api/citizen/cases", { data: { ids: [citizenCaseId] } });
    assert.equal(foreignDelete.status(), 200);
    assert.deepEqual(await (await citizen.request.get("/api/citizen/cases")).json(), [ { id: citizenCaseId, issue: 0, title: "Road repair · Suri", reference: "BT-CI-CASE", followUp: "2027-01-10", status: 1 } ]);
    const ownDelete = await citizen.request.delete("/api/citizen/cases", { data: { ids: [citizenCaseId] } });
    assert.equal(ownDelete.status(), 200);
    assert.deepEqual(await (await citizen.request.get("/api/citizen/cases")).json(), []);
    const foreignPage = await other.newPage();
    assert.equal((await foreignPage.goto("/checkout/"+order)).status(),404);
    assert.equal((await foreignPage.goto("/drafts/tracker/"+tracker.id)).status(),404);
    assert.equal((await other.request.patch("/api/billing",{data:{id:order}})).status(),404);
    const {rows:[lawyer]}=await pool.query("select id from users where email='reviewer@example.invalid'");
    await pool.query("insert into lawyers(user_id,full_name,bar_association,court_jurisdiction,practice_areas,district,latitude,longitude,status) values($1,'Acceptance Advocate','Fixture','Fixture',ARRAY['Fixture'],'Birbhum',24,87,'VERIFIED')",[lawyer.id]);
    await pool.query("insert into platform_purchases(id,owner,product,amount,state,starts,expires) values($1,$2,'CHAMBER_PRO',799,'PAID',now(),now()+interval '1 month')",[randomUUID(),lawyer.id]);
    const chamber=await other.newPage();
    await chamber.goto("/chamber");
    await chamber.getByRole("heading",{name:"Private chamber"}).waitFor();
    const client=await other.request.post("/api/chamber",{data:{action:"client",name:"CI Client",phone:null,intake:{}}});
    assert.equal(client.status(),200);
    const {rows:[person]}=await pool.query("select id from chamber_clients where owner=$1",[lawyer.id]);
    assert.equal((await other.request.post("/api/chamber",{data:{action:"case",client:person.id,title:"CI hearing",status:"OPEN",hearing:"2027-01-05",notes:"CI notes"}})).status(),200);
    await chamber.reload();
    await chamber.getByText("CI hearing",{exact:false}).first().waitFor({state:"attached"});
    assert.match(await (await other.request.get("/api/chamber/logs")).text(),/CI hearing/);
    await page.goto("/services/corrections?q=Akui");
    await page.getByRole("button",{name:"Request verification"}).first().click();
    await page.getByRole("status").waitFor();
    const admin=await context({viewport:{width:1280,height:800}});
    const management=await admin.newPage();
    await signIn(management,"admin@banglatrack.in",process.env.SEED_ADMIN_PASSWORD,"/admin");
    await management.goto("/admin/source-review?status=Correction+requested&q=Akui");
    await management.getByRole("button",{name:"Confirm official source"}).click();
    await management.getByText("0 matching entries · Page 1").waitFor();
    await management.goto("/admin/source-review?status=Verified&q=Akui");
    await management.getByRole("heading",{name:/Akui/}).waitFor();
    await management.goto("/admin/finance");
    assert.ok(!(await management.locator("main").innerText()).includes(order)); // No purchase row exists while sandbox is unconfigured.
    assert.ok(!(await management.locator("main").innerText()).includes("Private CI draft"));
    assert.equal((await citizen.request.post("/api/auth/logout",{data:{}})).status(),200);
    assert.equal((await citizen.request.get("/api/chamber/logs")).status(),401);
    console.log("Passed mobile atlas, sessions, RTI and escalation PDF, billing isolation, chamber CSV, citizen correction and admin review.");
  } finally {
    await browser.close();
    await pool.end();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
