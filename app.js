import express from 'express'
import { ObjectId } from 'mongodb'

export function createApp(jobs) {
  const app = express()
  app.use(express.json({limit:'8kb'}))
  app.use(express.static('public'))
  app.get('/api/jobs', async (_, res) => {
    res.json(await jobs.find().sort({date:-1, _id:-1}).toArray())
  })
  app.param('id', (req,res,next,id) => {
    if (!ObjectId.isValid(id)) return res.status(400).json({error:'Invalid application ID.'})
    req.key = {_id:new ObjectId(id)}
    next()
  })
  function validate(req,res,next) {
    const {company,role,status,date} = req.body ?? {}
    const valid = s => typeof s === 'string' && s.trim() && s.length <= 80
    if (!valid(company) || !valid(role) ||
        !['Applied','Interview','Offer','Closed'].includes(status) ||
        typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date)
      return res.status(400).json({error:'Check the company, role, stage and application date.'})
    req.job = {company:company.trim(),role:role.trim(),status,date}
    next()
  }
  app.post('/api/jobs',validate,async (req,res)=>{
    const result = await jobs.insertOne(req.job)
    res.status(201).json({...req.job,_id:result.insertedId})
  })
  app.put('/api/jobs/:id',validate,async (req,res,next)=>{
    const result = await jobs.updateOne(req.key,{$set:req.job})
    if (!result.matchedCount) return next()
    res.json({...req.key,...req.job})
  })
  app.delete('/api/jobs/:id',async (req,res,next)=>{
    if (!(await jobs.deleteOne(req.key)).deletedCount) return next()
    res.sendStatus(204)
  })
  app.use((_,res)=>res.status(404).json({error:'Resource not found. Refresh and try again.'}))
  app.use((err,req,res,next)=>{
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({error:'Invalid request body.'})
    console.error(err.name)
    res.status(503).json({error:'Database unavailable. Please try again.'})
  })
  return app
}
