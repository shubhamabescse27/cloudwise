import {estimate} from '../public/model.js'
import {timingSafeEqual} from 'node:crypto'
export default async function plans(req,res){
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 function send(code,data){res.statusCode=code;res.end(JSON.stringify(data))}
 const id=new URL(req.url,'https://localhost').searchParams.get('id')
 if(!['GET','POST'].includes(req.method))return send(405,{error:'Use GET or POST'})
 if(id&&!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id))return send(400,{error:'Invalid link'})
 if(!(id&&req.method==='GET')){
  if(!process.env.REVIEW_KEY)return send(503,{error:'Workspace not configured'})
  const expected=Buffer.from('Bearer '+process.env.REVIEW_KEY),got=Buffer.from(req.headers.authorization||'')
  if(got.length!==expected.length||!timingSafeEqual(got,expected))return send(401,{error:'Check the evaluator access code.'})
 }
 try{
  const {neon}=await import('@neondatabase/serverless')
  const sql=neon(process.env.DATABASE_URL)
  if(req.method==='POST'){
   const {title,inputs}=req.body||{}
   if(typeof title!=='string'||!title.trim()||title.length>64)return send(400,{error:'Provide a title of 1–64 characters.'})
   try{estimate(inputs)}catch{return send(400,{error:'Invalid workload'})}
   const [plan]=await sql`INSERT INTO plans(title,inputs) VALUES(${title.trim()},${JSON.stringify(inputs)}::jsonb) RETURNING *`
   return send(201,plan)
  }
  if(!id)return send(200,await sql`SELECT * FROM plans ORDER BY saved DESC`)
  const [plan]=await sql`SELECT * FROM plans WHERE id=${id}::uuid`
  return plan?send(200,plan):send(404,{error:'Plan not found'})
 }catch{return send(503,{error:'Database unavailable. Retry shortly.'})}
}
