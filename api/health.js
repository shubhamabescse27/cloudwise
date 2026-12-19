export default function health(req,res){
 res.setHeader('Content-Type','application/json')
 res.end(JSON.stringify({roll_no:process.env.ROLL_NO||'2500320101136',problem:2,commit:process.env.VERCEL_GIT_COMMIT_SHA||process.env.GIT_COMMIT||'local'}))
}
