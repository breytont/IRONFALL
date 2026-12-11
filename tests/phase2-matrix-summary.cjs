// Validate a complete crossed slice; summarize observed outcomes, not human win rates.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const [file, seed, pilot, loadout, spending] = process.argv.slice(2);
const runs = JSON.parse(fs.readFileSync(file, 'utf8'));
assert.equal(runs.length, 20, 'expected 20 cases');
const expected = new Set();
for (const chassis of ['scout','assault','heavy','breacher','marksman'])
  for (const researched of [false,true])
    for (const route of ['standard','hazard'])
      expected.add([chassis,researched,route].join(':'));
const incomplete = runs.filter(r => !r.reportOutcome || r.summary.some(w => w.timeout));
for (const r of incomplete) {
  const last = r.summary.at(-1);
  console.error('INCOMPLETE '+JSON.stringify({chassis:r.chassis,research:r.researched?'max':'fresh',seed:r.runSeed,route:r.routeMode,pilot:r.pilot,loadout:r.loadout,spending:r.spending,terminalOutcome:r.reportOutcome,diagnostic:last?.diagnostic,last: last && {wave:last.wave,state:last.state,timeout:last.timeout,elapsed:last.elapsed,seconds:last.seconds,remaining:last.remaining,queue:last.queue,hp:last.hp,scrap:last.scrap,objective:last.objective,objectiveKind:last.objectiveKind}}));
}
assert.equal(incomplete.length,0,'campaign slice contains incomplete operations; inspect INCOMPLETE diagnostics and raw artifact');
const damage = {}, fatalWaves = {}, rows = [];
let waves = 0, refits = 0, victories = 0, totalCleared = 0;
for (const r of runs) {
  const key = [r.chassis,r.researched,r.routeMode].join(':');
  assert(expected.delete(key), 'unexpected or repeated case: '+key);
  assert.equal(r.runSeed, Number(seed));
  assert.equal(r.pilot,pilot); assert.equal(r.loadout,loadout); assert.equal(r.spending,spending);
  assert(r.summary.length >= 1 && r.summary.length <= 12);
  assert.equal(r.report.waves.length,r.summary.length);
  assert(r.reportOutcome && typeof r.reportOutcome.victory === 'boolean', 'operation must finish');
  const outcome = r.reportOutcome, cleared = outcome.wavesCleared;
  assert.equal(cleared, r.summary.length - (outcome.victory ? 0 : 1));
  if (outcome.victory) { assert.equal(cleared,12); victories++; }
  else fatalWaves[cleared+1]=(fatalWaves[cleared+1]||0)+1;
  totalCleared += cleared;
  let creditsSpent=0;
  for (const [i,w] of r.summary.entries()) {
    assert.equal(w.wave,i+1); assert.equal(w.timeout,false,'wave timed out: '+key);
    assert(Number.isFinite(w.hp) && Number.isFinite(w.scrap) && w.scrap>=0);
    for (const [kind,n] of Object.entries(w.damageByKind)) {
      assert(Number.isFinite(n)&&n>=0); damage[kind]=(damage[kind]||0)+n;
    }
    waves++;
    if (w.decisions) {
      const d=w.decisions;
      const cost=d.repair+[...d.weapons,...d.chassis,...d.components].reduce((n,x)=>n+x.cost,0);
      assert(Math.abs(d.startScrap+d.routeReward-cost-d.endScrap)<1e-7 && d.endScrap>=0);
      assert.equal(d.creditStart-d.creditEnd,d.specializations.length);
      creditsSpent+=d.specializations.length; refits++;
    }
  }
  const last=r.summary.at(-1);
  rows.push({chassis:r.chassis,research:r.researched?'max':'fresh',route:r.routeMode,cleared,victory:outcome.victory,hull:last.hp,scrap:last.scrap,repairSpend:r.repairSpend,creditsSpent});
}
assert.equal(expected.size,0);
console.log(JSON.stringify({seed:Number(seed),pilot,loadout,spending,attempts:runs.length,waves,refits,victories,meanCleared:totalCleared/runs.length,fatalWaves,damage,rows},null,2));
