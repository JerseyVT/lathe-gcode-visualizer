const assert=require('node:assert/strict');
const parser=require('./parser.js'),core=require('./tutor-core.js');
const text='O1000\nG00 G18 G20 G99\nT0101\nG97 S1200 M03\nG00 X1.600 Z0.100\nG01 Z0.000 S1200 F0.010\nX1.300\nM30';
const parsed=parser.parseProgram(text);const snap={parsed,text};
assert.equal(parsed.halted,false);
const info=core.lineInfo(snap,7,parser);assert(info.keys.includes('G1'));assert(info.modal);
assert.match(core.offlineAnswer('G00 vs G01',info,snap,'beginner','explain'),/Rapid positioning[\s\S]*Linear feed/);
assert.match(core.offlineAnswer('Is this safe?',info,snap,'beginner','explain'),/cannot certify/);
assert(core.quizPool(snap,parser).some(q=>q.k==='G1'));
const broken=parser.parseProgram(text.replace(' F0.010',''));assert(broken.halted);const error=broken.diagnostics.find(d=>d.message.includes('positive F'));assert(error);assert.match(core.diagnosticHint(error),/modal/);
assert.equal(core.quizPool({parsed:parser.parseProgram('')},parser).length,0);
console.log('Tutor core assertions passed.');
const multi='O1000\nG20 G99\nT01\nG97 S1000 M03\nG00 Z.1 X1.1\nG01 Z.1 X.97\nG01 Z-3.0 X.97\nG02 Z-2.4 X1.1\nG01 Z18 X.87\nG01 F-0.01\nM30';
const strict=parser.parseProgram(multi), full=parser.reviewProgram(multi,{},strict);
assert.equal(strict.stopLine,6);assert(strict.steps.every(s=>s.lineNumber<6));
assert(full.diagnostics.some(d=>d.lineNumber===8&&d.severity==='error'&&d.reviewOnly&&/arc needs/.test(d.message)));
assert(full.diagnostics.some(d=>d.lineNumber===9&&d.severity==='warning'&&d.reviewOnly));
assert(full.diagnostics.some(d=>d.lineNumber===10&&d.severity==='error'&&d.reviewOnly));
assert(!full.diagnostics.find(d=>d.lineNumber===6).reviewOnly);
assert(!full.diagnostics.some(d=>d.lineNumber===6&&/running spindle/.test(d.message)));
assert(full.diagnostics.some(d=>d.lineNumber===7&&/positive F/.test(d.message)&&d.reviewOnly));
assert.equal(parser.parseProgram(multi.replace('G01 Z.1 X.97','G01 Z.1 X.97 S1000 F0.010')).stopLine,8);
assert(core.lineInfo({parsed:strict,review:full},8,parser).diagnostics.length);
assert.deepEqual(parser.reviewProgram('',{}).diagnostics,[]);
console.log('Full-source review assertions passed.');
// V3: modal cutting state, independent missing-value diagnostics, and rollback.
const check=(body)=>parser.parseProgram('O1000\nG20 G99\nT01\n'+body+'\nM30');
const validCases=[
 'G97 S1000 M03\nF0.010\nG00 X1.1 Z.1\nG01 X.97\nZ-.2',
 'G97 S1000 M03\nG00 X1.1 Z.1\nG01 X.97 F0.010\nZ-.2',
 'G00 X1.1 Z.1\nG01 X.97 S1000 F0.010 M03',
 'S1000\nM04\nF0.010\nG01 X.97',
 'G97 S1000 M03\nF0.010\nG01\nG28 U0 W0\nG00 X1.1 Z.1\nG01 X.97',
 'G97 S1000 M03\nF0.010\nG01 X.97\nM05\nM03\nZ-.2',
 'G97 S1000 M03\nF0.010\nG00 X1.1 Z.1\nG02 X.9 Z-.1 R.2'
];
for(const body of validCases)assert.equal(check(body).halted,false,body);
for(const body of ['G50 S2000\nF0.010\nG01 X.97','G50 S2000\nM03\nF0.010\nG01 X.97','S1000\nF0.010\nG01 X.97','G97 S1000 M03\nF0.010\nG01 X.97\nM05\nZ-.2','G97 S1000 M03\nF0.010\nG01 X.97 M05']){
 const p=check(body);assert(p.halted,body);assert(p.diagnostics.some(d=>d.severity==='error'&&/running spindle/.test(d.message)));assert(p.moves.every(m=>m.lineNumber<p.stopLine));
}
const noFeed=check('G50 S2000\nG97 S1000 M03\nG00 X1.1 Z.1\nG01 X.97');assert(noFeed.halted);assert(noFeed.diagnostics.some(d=>/positive F/.test(d.message)));assert(!noFeed.diagnostics.some(d=>/running spindle/.test(d.message)));
const noSetup=check('G01 X.97');assert.equal(noSetup.diagnostics.filter(d=>d.severity==='error').length,2);
const recovered=parser.reviewProgram('O1000\nG97 S1000 M03\nG01 X.97\nF0.010\nG01 X.9\nG02 X.8 Z-.1');assert(recovered.diagnostics.some(d=>d.lineNumber===6&&/arc needs/.test(d.message)&&d.reviewOnly));assert(!recovered.diagnostics.some(d=>d.lineNumber===5&&d.severity==='error'));
console.log('V3 modal-state assertions passed.');
