'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const rows=$$('#rows tr'), select=$('#trial');
function payment(){const r=rows[Number(select.value)];if(!r)return;const d=r.dataset, pub=d.mode==='public';$('#amount').textContent=d.amount;$('#payment-label').textContent=d.label;$('#receipt-link').href=d.url;$('#mode').textContent=pub?'PUBLIC CONTROL':'SHIELDED PAYMENT';$('#block').textContent=d.block;$('#hash').textContent=d.hash;$$('.field').forEach(x=>{x.textContent=pub?'Detected':'Not detected';x.classList.toggle('absent',!pub)});}
select.addEventListener('change',payment);let filter='all';function filterRows(){const q=$('#search').value.trim().toLowerCase();let count=0;rows.forEach(r=>{const d=r.dataset;const show=(filter==='all'||d.mode===filter)&&(!q||d.hash.toLowerCase().includes(q)||d.block.includes(q));r.hidden=!show;if(show)count++});$('#count').textContent=count+' record'+(count===1?'':'s');$('#empty').hidden=count!==0}
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filterRows()}));$('#search').addEventListener('input',filterRows);
const roles={public:['Public observer','Can inspect settlement metadata and commitments and encrypted notes. In the matched shielded trials the known payment fields were not detected.','Not disclosed by tested fields','No owner spending key','···','PUBLIC VIEW'],auditor:['Designated auditor','The deployment auditor can recover escrowed viewing keys by design. Both authorized auditors recovered synthetic notes in our local integration.','Readable by design; tested locally','Separate owner key required','◉','AUDITOR VIEW'],owner:['Payment owner','The owner retains the separate spend key. Genuine owner keys produced valid local proofs bound to the expected root.','Own notes readable','Owner key tested locally','✓','OWNER VIEW']};
$$('[data-role]').forEach(b=>b.addEventListener('click',()=>{const r=roles[b.dataset.role];$$('[data-role]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));['role-title','role-desc','read-access','spend-access','role-icon','role-short'].forEach((id,i)=>document.getElementById(id).textContent=r[i])}));
const proofs={owner:['✓','VERIFIER ACCEPTED','9 / 9','Genuine owner key generated valid proofs bound to the expected root.'],view:['×','INPUT REJECTED','9 / 9','The raw recovered viewing seed failed the spending-key length requirement. Format rejection alone does not prove cryptographic separation.'],wrong:['×','CIRCUIT REJECTED','9 / 9','An unrelated correctly formatted spending key failed circuit constraints.'],derived:['×','CIRCUIT REJECTED','6 / 6','A valid-format candidate derived from the view seed failed circuit constraints. This is one tested candidate, not exhaustive.'],root:['×','VERIFIER REJECTED','6 / 6','Changing the public Merkle root invalidated the proof.']};
$$('[data-proof]').forEach(b=>b.addEventListener('click',()=>{const r=proofs[b.dataset.proof];$$('[data-proof]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));['proof-symbol','proof-state','proof-total','proof-text'].forEach((id,i)=>document.getElementById(id).textContent=r[i])}));

const reduce=matchMedia('(prefers-reduced-motion: reduce)'),motion=$('#motion');let paused=reduce.matches;
function updateMotion(){document.body.classList.toggle('paused',paused);document.documentElement.classList.toggle('motion-paused',paused);motion.setAttribute('aria-pressed',String(paused));motion.textContent=reduce.matches?'Motion off':paused?'Resume motion':'Pause motion';motion.disabled=reduce.matches;window.dispatchEvent(new Event('ledger-motion'))}
motion.addEventListener('click',()=>{paused=!paused;updateMotion()});reduce.addEventListener('change',e=>{paused=e.matches;updateMotion()});updateMotion();
payment();filterRows();
const navLinks=$$('.top nav a');let scheduled=false;function scrollState(){scheduled=false;let max=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--progress',String(max?Math.min(1,scrollY/max):0));let active=null;for(const a of navLinks){const t=document.querySelector(a.hash);if(t&&t.getBoundingClientRect().top<=innerHeight*.35)active=a}navLinks.forEach(a=>a===active?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));window.dispatchEvent(new Event('ledger-scroll'))}function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scrollState)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});schedule();
$$('[data-role]').forEach(b=>b.addEventListener('click',()=>{let r=b.dataset.role;$('.optical-note').dataset.view=r;$$('[data-optical-field]').forEach(x=>{x.textContent=r==='public'?'••••••••••':({sender:'Readable',recipient:'Readable',amount:'Readable'})[x.dataset.opticalField]});$('#optical-authority').textContent=r==='owner'?'OWNER KEY':r==='auditor'?'VIEW ONLY':'NO OWNER KEY';stateEffect($('.note-sheet'))}));
function stateEffect(el){if(!el||paused||reduce.matches)return;el.classList.remove('state-change');void el.offsetWidth;el.classList.add('state-change')}
select.addEventListener('change',()=>stateEffect($('.experiment-result')));$$('[data-proof]').forEach(b=>b.addEventListener('click',()=>{$('.proof-display').dataset.case=b.dataset.proof;stateEffect($('.proof-display'))}));
if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target)}}),{threshold:.12});$$('.chapter,.hero').forEach(el=>io.observe(el));}

// Two synchronized controls, one conceptual disclosure state. No simulated transaction data.
function syncLens(role){
 const outcomes={public:['Payment fields: sealed','Spend: no owner key'],auditor:['Payment fields: readable by design','Spend: no owner key'],owner:['Own payment fields: readable','Spend: separate owner key']};
 const x=outcomes[role];if(!x)return;
 $$('.lens-controls button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lens===role)));
 $('#lens-reading').textContent=x[0];$('#lens-authority').textContent=x[1];
 $('#lens-stage').dataset.view=role;
 window.dispatchEvent(new CustomEvent('ledger-role',{detail:role}));
}
$$('[data-lens]').forEach(b=>b.addEventListener('click',()=>{$('[data-role='+b.dataset.lens+']').click()}));
$$('[data-role]').forEach(b=>b.addEventListener('click',()=>syncLens(b.dataset.role)));
syncLens('public');
