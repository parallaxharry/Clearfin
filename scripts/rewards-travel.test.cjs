const assert = require("node:assert/strict");
const test = require("node:test");
const {loadTs} = require("./load-ts.cjs");
const files = loadTs("src/lib/rewards/files.ts");
const engine = loadTs("src/lib/rewards/engine.ts");
const pairs = loadTs("src/app/tools/two-card-calculator/model.ts");
const cards = files.loadRewardDir(require("node:path").join(__dirname, "..", "content/rewards"));
const card = id => cards.find(c => c.id === id);
const score = (id, ...lines) => engine.valueCards([card(id)], lines.map(([category,annual,store])=>({category,annual,store})));
const gross = (...args) => score(...args).gross;

test("50 reviewed rules and scenario coverage",()=>{
  assert.ok(cards.length>=50);
  assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
  assert.equal(score("cobalt",["dining",12000],["grocery",24000]).net,1368.12);
  assert.equal(gross("cobalt",["grocery",1000,"walmart"]),10);
  assert.equal(gross("amex-gold",["grocery",1000],["travel",500]),30);
  assert.equal(gross("amex-platinum",["dining",1000],["other",500]),25);
  assert.equal(gross("scotia-gold",["grocery",20000,"sobeys"],["dining",30000],["gas",5000]),2750);
  assert.equal(gross("scotiabank-amex",["grocery",1000,"safeway"],["grocery",1000]),50);
  assert.equal(gross("scotia-passport",["grocery",1000,"freshco"],["dining",1000]),50);
  assert.equal(gross("scene-plus-visa",["grocery",1000,"freshco"],["grocery",1000]),30);
  assert.equal(gross("scotia-passport-privilege",["travel",1000],["dining",1000]),50);
  assert.equal(gross("scotia-platinum",["other",1000]),20);
});
test("travel values and category limits",()=>{
  assert.equal(gross("rbc-avion",["travel",1000],["other",1000]),22.5);
  assert.equal(gross("rbc-avion-platinum",["travel",1000]),10);
  assert.equal(gross("rbc-avion-privilege",["other",1000]),12.5);
  assert.equal(gross("td-rewards-visa",["grocery",6000],["dining",5000]),155);
  assert.equal(gross("td-platinum-travel",["grocery",1000]),22.5);
  assert.equal(gross("td-first-class",["grocery",1000],["recurring",1000],["travel",1000]),60);
  assert.equal(gross("mbna-rewards-world-elite",["grocery",51000],["dining",1000]),2560);
  assert.equal(gross("mbna-rewards-platinum",["dining",11000]),210);
});
test("Aeroplan account limits, fractional rates, separate airline purchases",()=>{
  assert.equal(gross("td-aeroplan-platinum",["other",15000]),100);
  assert.equal(gross("td-aeroplan",["gas",50000],["other",50000]),1250);
  assert.equal(gross("cibc-aeroplan-infinite",["gas",50000],["other",50000]),1200);
  assert.equal(gross("cibc-aeroplan-no-fee",["other",15000]),100);
  assert.equal(gross("td-aeroplan-privilege",["dining",2000],["travel",2000]),60);
  assert.equal(gross("cibc-aeroplan-privilege",["dining",120000]),1750);
  assert.equal(gross("amex-aeroplan",["dining",1000],["travel",1000]),32.5);
  assert.equal(gross("amex-aeroplan-card",["dining",1000],["travel",1000]),25);
});
test("published fee transitions and cash-only toggle",()=>{
  for(const [id,date,before,after] of [["td-aeroplan","2027-01-25",139,159],["cibc-aeroplan-privilege","2027-01-12",599,699],["amex-aeroplan","2027-01-12",599,799]]){
    assert.equal(files.feeAsOf(card(id),date).fee.annual,after);
    assert.equal(files.feeAsOf(card(id),"2027-01-11").fee.annual,before);
  }
  const opts={amex:true,paid:true,costco:true,quebec:false};
  const cash=pairs.comparePairs(cards,[600,300,150,200,500,300],{...opts,points:false});
  assert.ok(cash.allowed.every(c=>c.reward==='cash'));
  const all=pairs.comparePairs(cards,[600,300,150,200,500,300],opts);
  assert.ok(all.pairs.length>1000);
  assert.ok(all.single.lines.some(l=>l.line===5));
});
