import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {randomUUID} from 'node:crypto'
import catalog from './data.js'
const {team,services,days,hours,future,date}=catalog
const db=new DatabaseSync(process.env.ROZA_DB || (process.env.ROZA_TEST==='1'?':memory:':'roza.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS bookings(slot TEXT PRIMARY KEY,name TEXT,phone TEXT,service TEXT,artist TEXT,code TEXT,sent INTEGER DEFAULT 0)')
const port=Number(process.env.PORT || (process.env.ROZA_TEST==='1'?48119:48118))
const host=process.env.HOST || (process.env.ROZA_TEST==='1'?'127.0.0.1':'0.0.0.0')
const assets=new Map([
  ['/', 'index.html'],
  ...['index.html','data.js','app.js','theme.js','booking.js','style.css','booking.css',
      'vazir.woff2','rose.svg','rose.png','beauty.png'].map(file=>['/'+file,file]),
  ...readdirSync('images').filter(file=>/^[\w-]+\.webp$/.test(file))
    .map(file=>['/images/'+file,'images/'+file])
])
const mime={
  png:'image/png',webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',
  css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',html:'text/html; charset=utf-8'
}
createServer(async(req,res)=>{
function send(status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
try{
if(req.url!='/book'){
const file=assets.get(req.url.split('?')[0])
if(!file)return send(404,{})
res.setHeader('Content-Type',mime[file.split('.').pop()])
return res.end(readFileSync(file))}
if(req.method==='GET')return send(200,db.prepare('SELECT slot FROM bookings WHERE slot>=?').all(days()[0]).map(x=>x.slot))
if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send(400,{})
let body=''
req.setEncoding('utf8')
for await(const chunk of req){body+=chunk;if(body.length>2048)return send(413,{})}
const {g,i,a,d,h,name,phone}=JSON.parse(body)
if(![g,i,a].every(Number.isInteger)||!services[g]?.[i]||!team[g][a]||!days().includes(d)||!hours.includes(h)||typeof name!='string'||name.trim().length<2||name.length>60||typeof phone!='string'||!/^09[0-9]{9}$/.test(phone))return send(400,{})
const code=randomUUID().slice(0,8),service=services[g][i],artist=team[g][a]
if(!future(d,h)||!db.prepare('INSERT OR IGNORE INTO bookings(slot,name,phone,service,artist,code) VALUES(?,?,?,?,?,?)').run([d,g,a,h].join('/'),name,phone,service,artist,code).changes)return send(409,{})
const e=process.env,chat_id=e['BALE_CHAT_'+g+'_'+a]||e.BALE_MANAGER
let sent=false
if(chat_id&&e.BALE_TOKEN&&e.ROZA_TEST!=='1')try{
const r=await fetch('https://tapi.bale.ai/bot'+e.BALE_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id,text:['رزرو '+code,artist,service,date(d)+' '+h+':00',name,phone].join('\n')}),signal:AbortSignal.timeout(6000)})
sent=(await r.json()).ok===true
}catch{}
if(sent)db.prepare('UPDATE bookings SET sent=1 WHERE code=?').run(code)
send(200,{code,sent})
}catch{send(500,{})}
}).listen(port,host,()=>console.log('http://'+host+':'+port))


