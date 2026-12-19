import {patterns,estimate} from './model.js'
const $=id=>document.getElementById(id)
const say=s=>$('msg').textContent=s
const money=v=>'₹'+v.toLocaleString('en-IN',{maximumFractionDigits:2})
const hour=i=>String(i).padStart(2,'0')+':00'
const keys=['users','storageGB','transferGB','osControl','standard','campusData','external','community','vmSize']
let result,plans=[],token=''
function table(id,headers,rows){
 const t=document.createElement('table')
 for(const [i,row] of [headers,...rows].entries()){
  const tr=t.insertRow()
  for(const value of row){const cell=document.createElement(i?'td':'th');cell.textContent=value;tr.append(cell)}
 }
 $(id).replaceChildren(t)
}
const inputs=patterns.Campus.map((v,i)=>{
 const label=document.createElement('label'),field=document.createElement('input')
 label.textContent=hour(i);Object.assign(field,{type:'number',min:0,required:true,value:v,max:1000000})
 field.oninput=()=>$('pattern').value='Custom'
 label.append(field);$('hours').append(label);return field
})
function read(){
 const data={traffic:inputs.map(i=>i.valueAsNumber)}
 for(const k of keys){const e=$(k);data[k]=e.type==='checkbox'?e.checked:e.type==='number'?e.valueAsNumber:e.value}
 return data
}
function plot(id,series){
 const c=$(id),w=c.clientWidth,h=215
 if(!w)return
 c.width=w*2;c.height=h*2
 const g=c.getContext('2d');g.scale(2,2)
 const peak=Math.max(1,...series.flat()),n=series[0].length
 const x=i=>52+(w-72)*i/(n-1),y=v=>188-166*v/peak
 g.font='12px system-ui';g.fillStyle='#8c9fbb'
 for(let i=0;i<=4;i++){
  const v=i*peak/4;g.fillText(new Intl.NumberFormat('en',{notation:'compact'}).format(v),1,y(v)+4)
  g.fillRect(52,y(v),w-72,.4);const j=Math.round(i*(n-1)/4);g.fillText(j,x(j)-6,208)
 }
 series.forEach((a,j)=>{
  g.beginPath();g.strokeStyle=['#ff9948','#52bfff','#94a2bc'][j];g.lineWidth=j===2?1.5:3;g.setLineDash(j===2?[5,5]:j===1?[7,3]:[])
  a.forEach((v,i)=>{if(i&&n===24)g.lineTo(x(i),y(a[i-1]));g.lineTo(x(i),y(v))});g.stroke()
 })
}
function render(r){
 result=r;$('results').hidden=false;say('')
 $('advice').textContent=r.service+' · '+r.deployment
 $('reason').textContent=r.reason
 $('mix').textContent='Optimized mix · '+r.mix.base+' reserved + '+r.mix.extraHours+' extra VM-hours/month = '+money(r.mix.total)
 table('costs',['Plan','Compute','Storage','Transfer','Total'],r.costs.map(o=>[o.name,...[o.compute,o.storage,o.transfer,o.total].map(money)]))
 const s=r[$('mode').value]
 plot('curve',[s.need,s.active,s.need.map(()=>s.peak)])
 $('summary').textContent=s.waste+'% fixed waste · '+money(s.savings)+' saved/month'
 $('sla').textContent='Target breaches: '+(s.breaches.map(hour).join(', ')||'none')+'. Physical overload: '+(s.overload.map(hour).join(', ')||'none')
 table('hourly',['Hour','Req/s','Required','Active','Fixed'],s.need.map((v,i)=>[hour(i),inputs[i].value,v,s.active[i],s.peak]))
 plot('cross',[1,2].map(i=>r.cashflow.map(row=>row[i])))
 $('month').textContent=r.crossover?'On-premise costs less from month '+r.crossover:'No crossover in this period'
}
async function request(path,data){
 const res=await fetch('/api/'+path,{method:data?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(data)})
 const value=await res.json()
 if(!res.ok)throw Error(value.error||'Request failed')
 return value
}
window.onunhandledrejection=e=>say(e.reason.message)
function preview(){
 try{render(estimate(read()));$('caption').textContent='Edit hourly traffic · peak '+Math.max(...read().traffic)+' req/s'}
 catch(e){$('results').hidden=true;say(e.message)}
}
$('planner').oninput=preview
$('pattern').onchange=e=>{
 const a=patterns[e.target.value]
 if(!a){$('caption').parentElement.open=true;return}
 inputs.forEach((input,i)=>input.value=a[i]);$('title').value=e.target.value;preview()
}
$('planner').onsubmit=async e=>{e.preventDefault();const data=read(),r=await request('estimate',data);if(JSON.stringify(data)===JSON.stringify(read())){render(r);$('results').scrollIntoView()}}
$('mode').onchange=preview
window.onresize=()=>{if(result&&!$('results').hidden)render(result)}
$('pdf').onclick=()=>{if($('planner').reportValidity()){preview();window.print()}}
document.querySelector('a[href="#rules"]').onclick=()=>$('rules').open=true
async function list(){
 plans=await request('plans')
 for(const id of ['a','b'])$(id).replaceChildren(...plans.map(p=>new Option(p.title+' · '+p.id.slice(0,5),p.id)))
 $('b').selectedIndex=1
 $('links').replaceChildren(...plans.map(p=>{
  const a=document.createElement('a');a.href='/scenario/'+p.id;a.textContent=p.title+' ↗';a.target='_blank';return a
 }))
}
$('login').onclick=async()=>{
 if(token){location.reload();return}
 token=$('auth').value.trim()
 if(!token)return say('Enter the evaluator code.')
 try{await list()}catch(e){token='';throw e}
 $('auth').value='';$('auth').hidden=true;$('login').textContent='Sign out';$('library').hidden=false;say('Signed in')
}
$('save').onclick=async()=>{
 if(!$('planner').reportValidity())return
 const p=await request('plans',{title:$('title').value,inputs:read()})
 $('share').href='/scenario/'+p.id;$('share').hidden=false;$('share').target='_blank'
 await list();say('Saved. Copy the share link to open this scenario.')
}
$('compare').onclick=()=>{
 const pair=['a','b'].map(k=>plans.find(p=>p.id===$(k).value))
 if(!pair.every(Boolean)||pair[0]===pair[1])return say('Select two different plans.')
 const results=pair.map(p=>estimate(p.inputs))
 table('diff',['Metric',...pair.map(p=>p.title)],[...['service','deployment'].map(k=>[k,...results.map(r=>r[k])]),...results[0].costs.map((c,i)=>[c.name,...results.map(r=>money(r.costs[i].total))]),['Peak VMs',...results.map(r=>r.iaas.peak)],['Target misses',...results.map(r=>r.iaas.breaches.length)]])
 say('')
}
if(location.pathname.startsWith('/scenario/')){
 try{
 const p=await request('plans?id='+encodeURIComponent(location.pathname.split('/')[2]))
 $('title').value=p.title;$('pattern').value='Custom'
 for(const k of keys)$(k)[$(k).type==='checkbox'?'checked':'value']=p.inputs[k]
 inputs.forEach((e,i)=>e.value=p.inputs.traffic[i]);preview()
 }catch(e){say(e.message);$('results').hidden=true}
}else preview()
