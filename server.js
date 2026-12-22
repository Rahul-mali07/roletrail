import { MongoClient } from 'mongodb'
import { createApp } from './app.js'
import { MongoMemoryServer } from 'mongodb-memory-server-core'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

let local
if (!process.env.MONGODB_URI) {
  const dbPath = resolve('.data')
  await mkdir(dbPath,{recursive:true})
  local = await MongoMemoryServer.create({binary:{version:'8.2.6'},instance:{dbPath,storageEngine:'wiredTiger'}})
}
const client = new MongoClient(process.env.MONGODB_URI || local.getUri('roletrail'))
await client.connect()
const port = Number(process.env.PORT || 3000)
const server = createApp(client.db().collection('jobs')).listen(port,'127.0.0.1',
  ()=>console.log('RoleTrail running at http://127.0.0.1:'+port))
async function stop(){
  server.close()
  await client.close()
  await local?.stop({doCleanup:false})
}
process.once('SIGINT',stop)
process.once('SIGTERM',stop)

