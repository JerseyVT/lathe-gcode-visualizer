/* Educational knowledge layer. Does not change or certify the parsed program. */
(function(root){
'use strict';
const entries={
 G0:['Rapid positioning','Moves the tool rapidly to a coordinate, rather than using the programmed cutting feed.','The actual control may use a different rapid trajectory; the preview is schematic.','Which motion should you distinguish from a controlled feed move?'],
 G1:['Linear feed','Moves the tool in a straight line at the programmed feed.','The active feed mode determines whether F is distance per revolution or per minute.','What controls the rate of a straight cutting move?'],
 G2:['Clockwise arc','Moves along a clockwise circular arc in the active plane.','The parser interprets arc geometry in the X/Z plane using physical radius values.','What makes this path different from a straight line?'],
 G3:['Counterclockwise arc','Moves along a counterclockwise circular arc in the active plane.','Arc direction is interpreted in the active plane; R or I/K supplies geometry.','What determines the direction and curvature?'],
 G4:['Dwell','Pauses execution for the programmed dwell value.','The simulator shows a single playback block, not real dwell timing.','Why might a program pause without changing position?'],
 G9:['Exact stop','Requests an exact stop for this block.','The preview does not model acceleration or actual machine timing.','Does this command define new geometry?'],
 G18:['X/Z plane','Selects the turning plane used by this two-axis lathe.','Circular interpolation uses the selected X/Z plane.','Which two axes define the turning plane?'],
 G20:['Inch units','Interprets programmed dimensions in inches.','The simulator stores positions internally in inches and converts the readouts as needed.','What unit system is active?'],
 G21:['Metric units','Interprets programmed dimensions in millimeters.','The simulator converts metric dimensions to its internal inch representation.','What unit system is active?'],
 G28:['Reference return','Requests a reference return; this preview uses a schematic home position.','Intermediate moves and actual machine reference coordinates must be verified separately.','Why is preview home different from verified machine home?'],
 G40:['Cancel compensation','Cancels cutter or tool nose compensation.','Tool nose geometry and compensation are not modeled by this simulator.','What geometry is not modeled here?'],
 G50:['Spindle limit','Sets a programmed maximum spindle speed with S in this preview.','A speed limit is not the same as a spindle start or a validated machine limit.','Is a spindle limit the same as starting the spindle?'],
 G54:['Work offset','Selects the G54 work coordinate system.','Actual offset values are unavailable to this preview.','What machine-specific information is missing?'],
 G80:['Cancel cycle','Cancels a canned cycle.','Canned cycle expansion is not implemented in this simulator.','Does cancellation expand or execute a cycle?'],
 G96:['Constant surface speed','Requests constant surface speed, with RPM varying with diameter.','S represents surface speed, not fixed RPM; machine-specific limits must be verified.','Why might RPM change as diameter changes?'],
 G97:['Fixed spindle speed','Selects fixed RPM mode.','S is interpreted as RPM rather than surface speed.','What does S represent in this mode?'],
 G98:['Feed per minute','Interprets F as distance per minute on this lathe.','Units depend on G20 or G21; the classroom per-revolution rule applies to G99.','What does F measure in this mode?'],
 G99:['Feed per revolution','Interprets F as distance per spindle revolution.','The classroom parser checks a 0.05 in/rev equivalent maximum; this is not a universal safe feed.','How does spindle rotation relate to F?'],
 M0:['Program stop','Pauses the program until the operator resumes.','The simulator treats this as a pause block.','What happens before execution continues?'],
 M1:['Optional stop','Requests a stop when the control enables optional stop.','The preview assumes optional stop is enabled.','What control setting determines whether it pauses?'],
 M2:['Program end','Ends program execution in this preview.','Later blocks are not executed by the parser.','Should subsequent blocks be assumed to execute?'],
 M3:['Spindle forward','Requests forward spindle rotation.','A spindle command does not prove actual rotation, correct setup, or clearance.','What is the difference between spindle state and tool position?'],
 M4:['Spindle reverse','Requests reverse spindle rotation.','The appropriate direction depends on the actual setup and instructor guidance.','Does spindle direction define tool motion?'],
 M5:['Spindle stop','Requests the spindle stop.','The simulator tracks state but not physical deceleration.','Does stopping the spindle move the tool?'],
 M8:['Coolant on','Requests coolant on.','The backplotter does not simulate coolant or cutting physics.','Does the preview model coolant flow?'],
 M9:['Coolant off','Requests coolant off.','This does not change the geometric toolpath.','Does coolant state change the plotted geometry?'],
 M30:['Program end','Ends the program; the parser does not execute later blocks.','Actual reset behavior depends on the controller.','What happens to the remaining source blocks?'],
 X:['X diameter','Specifies the programmed diameter coordinate.','The plotted radial distance is X/2; negative X may cross the centerline.','If X changes, which physical direction changes?'],
 Z:['Z position','Specifies position along the spindle axis.','Z0 is the schematic front face in this simulator.','Which axis runs along the length of the workpiece?'],
 U:['Incremental X','Specifies an incremental change in X diameter.','The parser uses U for relative X instead of G91.','Is this an absolute coordinate or a change?'],
 W:['Incremental Z','Specifies an incremental change in Z.','The parser uses W for relative Z instead of G91.','Is this an absolute coordinate or a change?'],
 F:['Feed value','Specifies the feed, interpreted according to the active feed mode.','G98 is distance/minute and G99 is distance/revolution in this preview.','Which modal command tells you what F means?'],
 S:['Spindle value','Specifies speed or a limit, depending on the G-code context.','G97 uses RPM, G96 uses surface speed, and G50 S sets a limit.','Which active mode changes the meaning of S?'],
 T:['Tool selection','Identifies the requested tool and associated offset convention.','The preview does not know actual tool geometry or offset values.','What tool information cannot be verified here?'],
 R:['Arc radius','Specifies a physical arc radius in a supported circular block.','The radius and endpoints must describe a feasible circle.','How does radius affect the curved path?'],
 I:['Arc center X component','Specifies a radial arc-center component in supported arc blocks.','The preview treats I as physical radial distance, not diameter.','What information defines an arc besides its endpoints?'],
 K:['Arc center Z component','Specifies the axial arc-center component in supported arc blocks.','This is used with I to describe the center relative to the start.','What information defines an arc besides its endpoints?'],
 O:['Program number','Identifies the program in the opening source lines.','The classroom parser permits one standalone opening O number within the first five source lines.','Is the letter O interchangeable with the number zero?'],
 N:['Sequence number','Labels a source block.','It does not determine the tool position.','Does a line label itself cause motion?'],
 P:['Dwell parameter','Supplies the dwell parameter for supported G04 blocks.','The preview does not reproduce physical dwell timing.','What supported command uses P here?']
};
const key=w=>['G','M'].includes(w.letter)?w.letter+Number(w.value):w.letter;
function keysFor(raw,parser){return [...new Set(parser.parseWords(raw||'').map(key))];}
function display(k){return /^(G|M)\d$/.test(k)?k[0]+'0'+k[1]:k;}
function lineInfo(snapshot,line,parser){
 const p=snapshot.parsed, raw=p.lines[line-1]??'', step=p.steps.find(s=>s.lineNumber===line), diagnostics=(snapshot.review?.diagnostics??p.diagnostics).filter(d=>d.lineNumber===line);
 const words=keysFor(raw,parser), supported=words.filter(k=>entries[k]);
 const move=step?.moves.at(-1); if(move && !words.some(k=>/^G[0123]$/.test(k)) && !words.includes('G28')) {const k=move.type;if(entries[k]&&!supported.includes(k))supported.unshift(k);}
 return {line,raw,step,diagnostics,keys:supported,unknown:words.filter(k=>!entries[k]),modal:move && !words.some(k=>/^G[0123]$/.test(k))&&!words.includes('G28')};
}
function diagnosticHint(d){const m=d.message.toLowerCase();
 if(m.includes('no programmed positive f'))return 'Find the most recent positive F value before or on this feed move. Feed is modal; it need not be repeated if already set. Check the assignment and active feed mode.';
 if(m.includes('classroom feed limit'))return 'Inspect F, G98/G99 and the active unit system; compare with the classroom rule, not an assumed safe cutting value.';
 if(m.includes('chuck')||m.includes('rapid path'))return 'Compare the plotted path with the schematic stock and chuck. What real geometry and removed material are missing? Ask your instructor to verify clearance.';
 if(m.includes('spindle'))return 'Check the most recent M03/M04 or M05, the active speed mode and S before or on this block. G50 S only sets a limit; it does not start the spindle.';
 if(m.includes('arc needs')||m.includes('arc r cannot')||m.includes('radii do not match'))return 'Inspect the start point, endpoint and R or I/K geometry. Confirm the intended arc from the drawing; do not guess a radius.';
 if(m.includes('decimal'))return 'Look closely at how the coordinate or feed is written. Controller integer interpretation may differ from the preview.';
 if(m.includes('cycle')||m.includes('not supported')||m.includes('not interpreted'))return 'Check whether the command requires capabilities or machine data outside this two-axis preview. Do not assume the rest of the path was simulated.';
 if(m.includes('comment')||m.includes('interpret'))return 'Inspect the spelling, numeric addresses, parentheses and decimal notation in the flagged source line.';
 return 'Compare the source block, preceding modal state and the parser message. Verify the requirement with your course notes or instructor.';
}
function offlineAnswer(question,info,snapshot,level,mode){
 const q=question.toLowerCase();
 if(/safe|certif|approve|run (it|this|my|the program)|real machine/.test(q))return 'I cannot certify a CNC program or tell you it is safe to run. The parser models a simplified tool point, not full geometry, offsets, removed material or control settings. Review the source, control graphics and setup with your instructor.';
 if(/flag|error|warning|mistake|diagnostic|why.*stop/.test(q)){
 const ds=info.diagnostics.length?info.diagnostics:(snapshot.review?.diagnostics??snapshot.parsed.diagnostics);
 if(!ds.length)return 'The current parser reports no findings. That does not verify machine safety or complete G-code semantics.';
 return ds.slice(0,5).map(d=>`Line ${d.lineNumber} (${d.severity}${d.reviewOnly?", review only":""}): ${d.message}\n${diagnosticHint(d)}`).join('\n\n')+(ds.length>5?'\nSee Review for the other findings.':'');}
 const matched=[...new Set([...question.toUpperCase().matchAll(/\b([GM])\s*0*(\d+)\b/g)].map(m=>m[1]+Number(m[2])))];
 if(!matched.length){for(const [rx,k] of [[/\bfeed\b|\bfeedrate\b|\bF\b/i,'F'],[/\bspindle\b|\brpm\b/i,'S'],[/\bx\s*axis|\bdiameter\b/i,'X'],[/\bz\s*axis/i,'Z'],[/\btool offset\b/i,'T']])if(rx.test(question))matched.push(k);}
 const explicit=matched.length>0,selected=explicit?matched:/line|block|explain|hint/.test(q)?info.keys:[];
 if(!selected.length)return 'The offline tutor has a limited command glossary and parser explanations. Ask about a specific G/M code, feed, spindle, a flagged line, or “Explain this line.” Enable browser AI for broader questions if your device supports it.';
 return selected.slice(0,10).map(k=>{const e=entries[k];if(!e)return `${display(k)}: not covered by the offline glossary; check the course/controller reference.`;return `${display(k)}${mode==='hint'?'':' — '+e[0]}\n${mode==='hint'?e[3]:e[1]+(level==='beginner'?'':' '+e[2])}`;}).join('\n\n');
}
function quizPool(snapshot,parser){const result=[],seen=new Set();snapshot.parsed.lines.forEach((raw,i)=>{for(const k of keysFor(raw,parser)){if(!entries[k]||seen.has(k))continue;seen.add(k);result.push({k,line:i+1,raw});}});return result;}
return void (typeof module!=='undefined'&&module.exports?module.exports={entries,display,lineInfo,diagnosticHint,offlineAnswer,quizPool}:root.LatheTutorCore={entries,display,lineInfo,diagnosticHint,offlineAnswer,quizPool});
})(typeof globalThis!=='undefined'?globalThis:this);
