import {estimate} from '../public/model.js'
export default function handler(req,res){
 res.setHeader('Content-Type','application/json')
 if(req.method!=='POST'){res.statusCode=405;return res.end('{}')}
 try{res.end(JSON.stringify(estimate(req.body)))}
 catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
}
