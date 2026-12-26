// Kiểm tra nội dung đề và cách chấm. Chạy: node tools/test-practice.js
const fs=require('fs');global.window=global;const R=__dirname + '/../js/';global.TL={rng:s=>()=>{s=(s*1103515245+12345)>>>0;return s/4294967296}};
for(const f of ['exams.js','exams/nego.js'])eval(fs.readFileSync(R+f,'utf8'));
const q=id=>{for(const e of TL.EXAMS)for(const x of TL.examItems(e))if(x.q.id===id)return x.q};
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
for(const e of TL.EXAMS){ok(TL.examTotal(e)===10,'total '+e.id);
 const ids=TL.examItems(e).map(x=>x.q.id);ok(new Set(ids).size===ids.length,'dup');
 for(const x of TL.examItems(e)){const z=x.q;ok(z.why,'why '+z.id);ok(z.lesson||z.grammar,'link');if(z.grammar)ok(TL.GRAMMAR[z.grammar],'g');
  if(x.part.kind==='mcq'){ok(new Set(z.o).size===z.o.length,'opts '+z.id);ok(!z.fixed||z.a!==undefined,'a');for(let s=1;s<50;s++)ok(TL.examOrder(z,s*7919).slice().sort().join()===z.o.map((_,i)=>i).join(),'order')}
  if(z.key)ok(TL.keyOk(z,z.model),'model '+z.id);
  if(x.part.kind==='para')for(const m of z.model){const h=TL.paraHints(z,m);ok(h.suggest===1&&!h.slips.length,'para '+z.id+' '+m+JSON.stringify(h));console.log(z.id,h.words,'words')}}}
const T=(id,v,want)=>ok(TL.keyOk(q(id),v)===want,id+' '+v);
T('w1','you order 1,000 units, we\'ll reduce the price',true);T('w1','If you buy 1000 units then we will lower the price.',true);T('w1','you will order 1000 units, we will reduce the price',false);T('w1','you orders 1000 units we will reduce the price',false);
T('w2','must be paid by the buyer before Friday',true);T('w2','must paid before Friday',false);T('w2','has to be paid before friday',true);
T('w3','you please send the contract to us today',true);T('w3','you to send us the contract today',false);T('w4','is higher than ours',true);T('w4','is more high than ours',false);T('w4','is not as low as our price',true);
T('g2','you confirm today, we can deliver the goods next week',true);T('g2','you confirm the order today, we can deliver next week',true);T('g4','hearing from you soon!',true);T('g4','hear from you',false);T('g3','you please let us know your delivery date',true);
T('d2','March 18',true);T('d2','18/3',true);T('d2','11 March',false);T('d2','the 18th of March',true);T('d3','Danang',true);T('d1','#417',true);T('d1','471',false);
const P=(id,v)=>console.log(id,v,JSON.stringify(TL.paraHints(q(id),v)));
P('p1','We cannot accept your price because it is above our budget.');P('p1',"We can't take this price since it is over our budget");P('p1','I like your price');P('p2','You must be fined if the goods are not delivered on time');P('p2','If you will be late you pay');
console.log(JSON.stringify(TL.rewriteDiff(q('w2'),'must paid before Friday')),JSON.stringify(TL.rewriteDiff(q('w1'),'you will order 1,000 units, we will reduce the price.')));
// ô trống của bài đục lỗ
const c=TL.exam('nego').parts[1];ok((c.text.match(/\{\d\}/g)||[]).length===c.qs.length,'gaps');
let m=TL.markExam(TL.exam('nego'),{answers:{m1:0,m2:1,r4:1,w1:'you will order',p1:'abc'}});ok(m.got===.75&&m.open,'mark '+m.got);
m=TL.markExam(TL.exam('nego'),{answers:{w1:'x y'},given:{w1:.25},graded:true});ok(m.got===.25&&!m.open,'mark2');
ok(TL.markExam(TL.exam('nego'),{answers:{}}).got===0,'blank');
console.log(bad ? bad + ' lỗi' : 'Đạt hết');
process.exit(bad ? 1 : 0);
