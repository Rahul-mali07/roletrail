import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'

const stages = ['Applied','Interview','Offer','Closed']
async function api(path='',method='GET',job){
  const response = await fetch('/api/jobs'+path,{
    method,headers:{'Content-Type':'application/json'},body:JSON.stringify(job)
  })
  if(response.status===204) return
  const data = await response.json()
  if(!response.ok) throw Error(data.error)
  return data
}

function App(){
  const [jobs,setJobs] = useState([])
  const [stage,setStage] = useState('All')
  const [query,setQuery] = useState('')
  const [draft,setDraft] = useState(null)
  const [busy,setBusy] = useState(true)
  const [error,setError] = useState('')
  async function run(action){
    setBusy(true)
    setError('')
    try { await action() }
    catch(e){ setError(e.message) }
    finally { setBusy(false) }
  }
  useEffect(()=>{run(async()=>setJobs(await api()))},[])
  function save(event){
    event.preventDefault()
    run(async()=>{
      const id = draft._id
      const saved = await api(id?'/'+id:'',id?'PUT':'POST',draft)
      setJobs([saved,...jobs.filter(j=>j._id!==id)])
      setDraft(null)
      setStage('All')
      setQuery('')
    })
  }
  function remove(job){
    if(confirm('Delete '+job.role+' at '+job.company+'?')) run(async()=>{
      await api('/'+job._id,'DELETE')
      setJobs(jobs.filter(j=>j._id!==job._id))
    })
  }
  const visible = jobs.filter(j=>(stage==='All'||stage===j.status) &&
    (j.company+' '+j.role).toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>b.date.localeCompare(a.date))
  return <>
    <header><b><i>↗</i> RoleTrail</b><small>Personal workspace</small></header>
    <main>
      <section><h1>Applications</h1>
      <button className="primary" disabled={busy} onClick={()=>{
        const today = new Date()
        today.setMinutes(today.getMinutes()-today.getTimezoneOffset())
        setError('')
        setDraft({company:'',role:'',date:today.toISOString().slice(0,10),status:'Applied'})
      }}>＋ Add application</button></section>
      <nav>{['All',...stages].map(s=><button key={s} aria-pressed={stage===s} onClick={()=>setStage(s)}>
        {s}<strong>{s==='All'?jobs.length:jobs.filter(j=>j.status===s).length}</strong>
      </button>)}</nav>
      <article>
        <section><b>Application history</b><input type="search" aria-label="Search" placeholder="Search company or role" value={query} onChange={e=>setQuery(e.target.value)}/></section>
        {!draft && error && <p role="alert">{error}</p>}
        {!visible.length && <p>{busy?'Loading…':jobs.length?'No matching applications.':'Add your first application to start tracking your search.'}</p>}
        {visible.map(j=><div className="row" key={j._id}>
          <i>{j.company[0].toUpperCase()}</i>
          <div><b>{j.role}</b><small>{j.company}</small></div>
          <span className={j.status}>{j.status}</span>
          <time>{new Date(j.date+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</time>
          <div><button disabled={busy} onClick={()=>{setError('');setDraft(j)}}>Edit</button>
          <button disabled={busy} onClick={()=>remove(j)}>Delete</button></div>
        </div>)}
      </article>
    </main>
    {draft && <dialog ref={el=>{if(el&&!el.open) el.showModal()}} onCancel={e=>{e.preventDefault();if(!busy)setDraft(null)}}>
      <form onSubmit={save}><h2>{draft._id?'Edit':'Add'} application</h2>
        {['company','role','date','status'].map(k=>{
          const props = {required:true,value:draft[k],onChange:e=>setDraft({...draft,[k]:e.target.value})}
          return <label key={k}>{k==='date'?'Application date':k}
            {k==='status'?<select {...props}>{stages.map(s=><option key={s}>{s}</option>)}</select>:
              <input {...props} maxLength={80} type={k==='date'?'date':'text'}/>}</label>
        })}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} type="button" onClick={()=>{setError('');setDraft(null)}}>Cancel</button>
        <button className="primary" disabled={busy}>Save application</button>
      </form>
    </dialog>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
