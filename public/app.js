const $=id=>document.getElementById(id);
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const CATS={food:"Food & drink",retail:"Retail & gifts",craft:"Handmade & craft",services:"Services",beauty:"Beauty & wellness",online:"Online shop",other:"Independent business"};
const fmt=n=>Number(n||0).toLocaleString("en-US");
MONTHS.forEach((m,i)=>{const o=document.createElement("option");o.value=i+1;o.textContent=m;if(i===11)o.selected=true;$("bestMonth").append(o)});

function values(){return{name:$("businessName").value.trim()||"Your Business",category:$("category").value,bestMonth:+$("bestMonth").value,
orders:+$("orders").value||0,customers:+$("customers").value||0,repeatRate:+$("repeatRate").value,rating:+$("rating").value/10,
product:$("bestProduct").value.trim(),milestone:$("milestone").value.trim(),consent:$("consent").checked}}

function archetype(v){
 if(v.repeatRate>=60)return["The Neighborhood Anchor","People don't just buy from you — they come back, and they bring friends. Loyalty was your superpower in 2026."];
 if(v.orders>=2000)return["The Quiet Powerhouse","Thousands of orders, zero fuss. You ran a small business with big-business stamina."];
 if(v.rating>=4.9&&v.orders>=100)return["The Five-Star Favorite","Near-perfect ratings at real volume. Your customers are quietly doing your marketing for you."];
 if(v.bestMonth===12)return["The December Dynamo","You saved your best for the holiday rush — and the rush showed up for you."];
 if(v.customers&&v.orders/v.customers>=1.6)return["The Habit Maker","Your customers ordered again and again. You didn't sell a product, you became a routine."];
 if(v.orders>0&&v.orders<150)return["The Brave Beginner","Every big shop started with a first hundred orders. You planted something real this year."];
 return["The Steady Heartbeat","Week after week, order after order — you kept the neighborhood running. That's the whole job, done well."]}

function render(){
 const v=values();
 $("repeatOut").textContent=v.repeatRate+"%";$("ratingOut").textContent=v.rating.toFixed(1)+" ★";
 $("rName").textContent=v.name;$("rCategory").textContent=CATS[v.category];
 $("rOrders").textContent=v.orders?fmt(v.orders):"—";$("rCustomers").textContent=v.customers?fmt(v.customers):"—";
 $("rRepeat").textContent=v.repeatRate+"%";$("rRating").textContent=v.rating.toFixed(1)+" ★";
 $("rMonth").textContent=MONTHS[v.bestMonth-1];$("rProduct").textContent=v.product||"—";
 $("rMilestone").textContent=v.milestone?"“"+v.milestone+"”":"";
 return v}
document.querySelectorAll("input,select").forEach(el=>el.addEventListener("input",render));render();

async function loadStats(){
 try{const r=await fetch("/api/stats");if(!r.ok)throw 0;const s=await r.json();
  $("statShops").textContent=fmt(s.totalShops);$("statMedian").textContent=fmt(Math.round(s.medianOrders));
  $("statRepeat").textContent=Math.round(s.avgRepeat)+"%";$("statMonth").textContent=MONTHS[s.topMonth-1]||"—";
  $("livePill").innerHTML="<i></i> Ledger live · "+fmt(s.totalShops)+" shops";
 }catch{$("livePill").textContent="Ledger preview mode";
  $("statShops").textContent="240+";$("statMedian").textContent="—";$("statRepeat").textContent="—";$("statMonth").textContent="December"}}
loadStats();

let lastResult=null;
$("wrappedForm").addEventListener("submit",async e=>{
 e.preventDefault();const v=render();$("formError").textContent="";
 if(!v.orders||v.orders<1){$("formError").textContent="Add your orders this year (a rough number is fine) so we can print your receipt.";$("orders").focus();return}
 const btn=$("printBtn");btn.disabled=true;btn.textContent="Printing…";
 const [title,note]=archetype(v);$("rArchetype").textContent=title;$("rArchetypeNote").textContent=note;
 try{
  const r=await fetch("/api/wrapped",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({category:v.category,orders:v.orders,customers:v.customers||null,repeatRate:v.repeatRate,rating:v.rating,bestMonth:v.bestMonth,join:v.consent})});
  if(!r.ok)throw new Error("ledger");
  const d=await r.json();lastResult=d;
  $("rPercentiles").hidden=false;
  $("rPctOrders").textContent="Top "+Math.max(1,100-Math.round(d.ordersPercentile))+"%";
  $("rPctCategory").textContent="Top "+Math.max(1,100-Math.round(d.categoryPercentile))+"%";
  $("rPctRepeat").textContent="Top "+Math.max(1,100-Math.round(d.repeatPercentile))+"%";
  $("rCompared").textContent=fmt(d.totalShops)+" shops";
  $("status").textContent=v.consent?"Printed! Your anonymous numbers joined the ledger ("+fmt(d.totalShops)+" shops).":"Printed! Compared against "+fmt(d.totalShops)+" shops — your numbers were not stored.";
  loadStats();
 }catch{$("status").textContent="Printed in preview mode — the live ledger could not be reached, so percentiles are hidden rather than faked."}
 const stamp=$("stamp");stamp.classList.remove("on");void stamp.offsetWidth;stamp.classList.add("on");
 btn.disabled=false;btn.textContent="Print my 2026 receipt →";
 document.querySelector(".preview-wrap").scrollIntoView({behavior:"smooth",block:"center"});
});

$("sampleBtn").addEventListener("click",()=>{
 $("businessName").value="Warung Kopi Senja";$("category").value="food";$("bestMonth").value=12;
 $("orders").value=1284;$("customers").value=842;$("repeatRate").value=57;$("rating").value=49;
 $("bestProduct").value="Iced palm-sugar coffee";$("milestone").value="Hired our first part-timer in June";
 render();$("wrappedForm").requestSubmit();
});

function caption(){const v=values();const pct=lastResult?` Our orders landed in the top ${Math.max(1,100-Math.round(lastResult.ordersPercentile))}% of ${fmt(lastResult.totalShops)} small businesses in the ledger.`:"";
 return `🧾 ${v.name} — our 2026, on one receipt: ${fmt(v.orders)} orders, ${v.repeatRate}% repeat customers, best month ${MONTHS[v.bestMonth-1]}.${pct} Print yours with Small Business Wrapped 2026. #NetlifyUnwrapped #SmallBusinessWrapped`}
$("copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(caption());$("status").textContent="Caption copied — paste it anywhere."}catch{$("status").textContent=caption()}});
$("shareBtn").addEventListener("click",async()=>{const text=caption();
 if(navigator.share){try{await navigator.share({title:"Small Business Wrapped 2026",text,url:location.href})}catch{}}
 else{try{await navigator.clipboard.writeText(text+" "+location.href);$("status").textContent="Share text copied."}catch{$("status").textContent=text}}});

$("downloadBtn").addEventListener("click",()=>{
 const v=render();const W=1080,H=1400,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
 x.fillStyle="#17352a";x.fillRect(0,0,W,H);
 x.fillStyle="#fff7e6";x.beginPath();x.moveTo(90,60);x.lineTo(990,60);x.lineTo(990,1310);
 for(let px=990;px>90;px-=45){x.lineTo(px-22,1340);x.lineTo(px-45,1310)}x.closePath();x.fill();
 x.fillStyle="#17352a";x.textAlign="center";x.font="700 30px 'Courier New',monospace";
 x.fillText("★ SMALL BUSINESS WRAPPED ★",540,140);
 x.font="900 58px 'Courier New',monospace";wrap(x,v.name,540,225,800,64,2);
 x.font="30px 'Courier New',monospace";x.fillStyle="#5a5344";x.fillText(CATS[v.category]+" · 2026",540,345);
 line(x,150,390,930);x.textAlign="left";x.fillStyle="#17352a";x.font="34px 'Courier New',monospace";
 const rows=[["Orders fulfilled",v.orders?fmt(v.orders):"—"],["Customers served",v.customers?fmt(v.customers):"—"],
 ["Repeat customers",v.repeatRate+"%"],["Average rating",v.rating.toFixed(1)+" ★"],["Best month",MONTHS[v.bestMonth-1]],
 ["Best seller",v.product||"—"]];
 if(lastResult)rows.push(["Orders percentile","Top "+Math.max(1,100-Math.round(lastResult.ordersPercentile))+"%"],
 ["Shops compared",fmt(lastResult.totalShops)]);
 rows.forEach((r,i)=>{const y=455+i*58;x.textAlign="left";x.fillText(r[0],150,y);x.textAlign="right";x.font="700 34px 'Courier New',monospace";x.fillText(String(r[1]).slice(0,26),930,y);x.font="34px 'Courier New',monospace"});
 const ay=455+rows.length*58+40;line(x,150,ay-45,930);
 x.textAlign="center";x.font="700 24px 'Courier New',monospace";x.fillStyle="#8a7f63";x.fillText("YOUR 2026 ARCHETYPE",540,ay);
 x.fillStyle="#1d4d3b";x.font="900 46px 'Courier New',monospace";x.fillText($("rArchetype").textContent,540,ay+62);
 x.fillStyle="#17352a";x.font="26px 'Courier New',monospace";
 x.fillText("THANK YOU FOR KEEPING THE NEIGHBORHOOD RUNNING",540,1245);
 let bx=300;while(bx<760){const w=3+((bx*7)%9);x.fillRect(bx,1140,w,70);bx+=w+7}
 const a=document.createElement("a");a.download="small-business-wrapped-2026.png";a.href=c.toDataURL("image/png");a.click();
 $("status").textContent="Receipt PNG downloaded — post it wherever your customers are.";
});
function line(x,a,y,b){x.strokeStyle="#17352a";x.lineWidth=3;x.beginPath();x.moveTo(a,y);x.lineTo(b,y);x.stroke()}
function wrap(x,text,cx,y,maxW,lh,maxLines){const words=text.split(" ");let lines=[],cur="";
 for(const w of words){if(x.measureText(cur+" "+w).width>maxW&&cur){lines.push(cur);cur=w}else cur=cur?cur+" "+w:w}
 if(cur)lines.push(cur);lines.slice(0,maxLines).forEach((l,i)=>x.fillText(l,cx,y+i*lh))}
