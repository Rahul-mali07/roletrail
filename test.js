import test from 'node:test'
import assert from 'node:assert/strict'
import {MongoMemoryServer} from 'mongodb-memory-server-core'
import {MongoClient} from 'mongodb'
import {createApp} from './app.js'

test('application lifecycle in an isolated MongoDB database',async t=>{
  const db = await MongoMemoryServer.create({binary:{version:'8.2.6'}})
  const client = new MongoClient(db.getUri())
  const jobs = client.db().collection('jobs')
  const server = createApp(jobs).listen(0,'127.0.0.1')
  t.after(async()=>{server.close(); await client.close(); await db.stop()})
  await new Promise(resolve=>server.once('listening',resolve))
  const url = 'http://127.0.0.1:'+server.address().port+'/api/jobs'
  const send = (method,path='',body)=>fetch(url+path,{
    method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)
  })
  const job = {company:' Studio ',role:'Developer',status:'Applied',date:'2026-12-10'}
  for(const invalid of [{company:' '},{role:42},{date:'2026-02-30'},{status:'Invalid'}])
    assert.equal((await send('POST','',{...job,...invalid})).status,400)
  assert.equal((await send('DELETE','/bad')).status,400)
  const created = await send('POST','',job)
  assert.equal(created.status,201)
  const path = '/'+(await created.json())._id
  assert.equal((await jobs.findOne()).company,'Studio')
  assert.equal((await send('PUT',path,{...job,status:'Offer'})).status,200)
  assert.equal((await (await send('GET')).json())[0].status,'Offer')
  assert.equal((await send('DELETE',path)).status,204)
  assert.equal(await jobs.countDocuments(),0)
  assert.equal((await send('DELETE',path)).status,404)
})

