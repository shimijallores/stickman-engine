const m = await import('./dmCam.js'); const a = await import('./dmAnim.js');
console.log('NF', a.NF, 'T_END', a.T_END, JSON.stringify(a.T));
for (const t of process.argv.slice(2).map(Number)) { const c = m.camAt(t); console.log(t, c.pos.map(v=>v.toFixed(1)).join(','), '|', c.look.map(v=>v.toFixed(1)).join(','), c.fov.toFixed(0)); }
