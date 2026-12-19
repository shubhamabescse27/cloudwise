import http from 'node:http'
import {readFile} from 'node:fs/promises'
import health from './api/health.js'
import estimate from './api/estimate.js'
http.createServer(async(req,res)=>{
 if(req.url==='/health')return health(req,res)
 if(req.url==='/api/estimate'){
 let data='';for await(const part of req)data+=part
 try{req.body=JSON.parse(data||'{}')}catch{res.statusCode=400;return res.end('Invalid JSON')}
 return estimate(req,res)
 }
 const path=req.url==='/'?'/index.html':req.url
 if(!['/index.html','/model.js','/rates.js'].includes(path)){res.statusCode=404;return res.end()}
 res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
 res.end(await readFile('public'+path))
}).listen(3000,'127.0.0.1',()=>console.log('http://127.0.0.1:3000'))
