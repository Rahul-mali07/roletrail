import {chromium} from 'playwright'
import {MongoMemoryServer} from 'mongodb-memory-server-core'
import {MongoClient} from 'mongodb'
import {createApp} from './app.js'
import assert from 'node:assert/strict'

const db = await MongoMemoryServer.create({binary:{version:'8.2.6'}})
const client = new MongoClient(db.getUri())
const server = createApp(client.db().collection('jobs')).listen(0,'127.0.0.1')
await new Promise(resolve=>server.once('listening',resolve))
let browser
try {
  browser = await chromium.launch({channel:'chrome'})
  const page = await browser.newPage({viewport:{width:1280,height:900}})
  page.setDefaultTimeout(5000)
  const url = 'http://127.0.0.1:'+server.address().port
  for(const [company,role,status,day] of [
    ['Orbit Studio','Frontend Developer','Interview',18],
    ['Juniper Labs','Software Engineering Intern','Applied',16],
    ['Maple Works','React Developer','Offer',14],
    ['Brightline','Product Engineer','Closed',12]
  ]) await page.request.post(url+'/api/jobs',{data:{company,role,status,date:'2026-12-'+day}})
  await page.goto(url)
  await page.getByText('Orbit Studio').waitFor()
  await page.screenshot({path:'preview.png',animations:'disabled'})
  await page.getByText('Add application',{exact:false}).click()
  await page.getByLabel('company').fill('Example')
  await page.getByLabel('role').fill('Designer')
  await page.getByText('Save application').click()
  const row = page.locator('.row').filter({hasText:'Example'})
  await row.getByText('Edit').click()
  await page.getByLabel('status').selectOption('Offer')
  await page.getByText('Save application').click()
  await row.getByText('Offer').waitFor()
  await page.reload()
  await page.getByLabel('Search').fill('Example')
  await row.waitFor()
  assert.equal(await page.locator('.row').count(),1)
  page.on('dialog', d=>d.accept())
  await row.getByRole('button',{name:'Delete'}).click()
  await page.getByText('No matching applications.').waitFor()
  console.log('Browser workflow passed')
} finally {
  await browser?.close()
  server.close()
  await client.close()
  await db.stop()
}


