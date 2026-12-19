import {rates} from './rates.js'
export function required(load,size='small'){
 if(!Number.isFinite(load)||load<0||!Object.hasOwn(rates.vm,size)) throw Error('Invalid traffic or VM')
 const capacity=rates.vm[size][0]
 return Math.max(rates.minimum,Math.ceil(load/(capacity*rates.target)))
}
export const patterns={
 Campus:[8,5,4,4,5,12,20,60,96,170,240,156,130,180,230,151,91,65,57,38,24,17,13,8],
 Delivery:[20,10,8,6,10,25,45,95,125,90,80,160,350,290,120,85,90,150,225,410,370,205,100,60],
 Constant:Array(24).fill(125)
}
const cash=v=>Math.round(v*100)/100
function schedule(loads,[capacity,price],step=Infinity){
 const need=loads.map(v=>Math.max(rates.minimum,Math.ceil(v/(capacity*rates.target))))
 const peak=Math.max(...need),orders=[],breaches=[],overload=[]
 const active=need.map((n,h)=>{
  const serving=Math.min(n,orders[h-rates.delayHours]??rates.minimum)
  orders.push(Math.min(n,serving+step))
  if(serving<n)breaches.push(h)
  if(serving*capacity<loads[h])overload.push(h)
  return serving
 })
 const sum=a=>a.reduce((v,n)=>v+n,0)
 const fixed=peak*rates.hours
 return {need,active,peak,breaches,overload,waste:cash(100*(fixed-sum(need))/fixed),
  savings:cash((fixed-sum(active))*price*rates.days),compute:sum(active)*price*rates.days}
}
export function estimate(input){
 const {users,storageGB,transferGB,traffic,vmSize='small',osControl=false,campusData=false,standard=false,external=false,community=false}=input
 const valid=v=>Number.isFinite(v)&&v>=0&&v<=1e6
 if(![users,storageGB,transferGB].every(valid)||!Number.isInteger(users))throw Error('Enter non-negative usage and whole users, up to one million.')
 if(!Array.isArray(traffic)||traffic.length!==24||!traffic.every(valid))throw Error('Enter 24 hourly loads between 0 and 1,000,000.')
 if(typeof vmSize!=='string'||!Object.hasOwn(rates.vm,vmSize)||![osControl,campusData,standard,external,community].every(x=>typeof x==='boolean'))throw Error('Check VM size and preferences.')
 const service=osControl?'IaaS':standard?'SaaS':'PaaS'
 const deployment=campusData?(external?'Hybrid':'Private'):community?'Community':'Public'
 const reason={IaaS:'The guest OS needs your control.',SaaS:'A ready-made subscription meets the requirement.',PaaS:'The custom app can run on a managed runtime.'}[service]+' '+{Hybrid:'Keep records on campus and host the public tier separately.',Private:'Keep restricted data on dedicated campus infrastructure.',Community:'Partner institutions share governance.',Public:'No campus or institutional restriction applies.'}[deployment]
 const vm=rates.vm[vmSize],iaas=schedule(traffic,vm),paas=schedule(traffic,rates.paas,rates.paasStep)
 const s=rates.server,count=Math.max(1,Math.ceil(Math.max(...traffic)/(rates.target*s.capacity)))
 const storage=cash(storageGB*rates.storage),transfer=cash(transferGB*rates.transfer)
 const reserve=vm[1]*rates.hours*rates.days*(1-rates.reservedDiscount)
 const costs=Object.entries({'Metered IaaS':iaas.compute,'Reserved IaaS':iaas.peak*reserve,PaaS:paas.compute,SaaS:users*rates.saasUser,'On-premise':count*(s.purchase/s.months+s.upkeep)}).map(([name,v])=>({name,compute:cash(v),storage,transfer,total:cash(v+storage+transfer)}))
 // The mixed cost is piecewise linear between distinct hourly demand levels.
 const mix=[...new Set([0,...iaas.need])].map(base=>{
  const extra=iaas.need.reduce((a,n)=>a+Math.max(0,n-base),0)
  return {base,extraHours:extra*rates.days,total:cash(base*reserve+extra*rates.days*vm[1]+storage+transfer)}
 }).sort((a,b)=>a.total-b.total)[0]
 const cashflow=Array.from({length:61},(_,m)=>[m,cash(m*costs[0].total),cash(count*s.purchase+m*(count*s.upkeep+storage+transfer))])
 return {service,deployment,reason,costs,iaas,paas,mix,cashflow,crossover:cashflow.find(([m,a,b])=>m&&b<a)?.[0]??null}
}
