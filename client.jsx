import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'

const stages = ['Applied','Interview','Offer','Closed']
const demo = typeof BROWSER_DEMO !== 'undefined' && BROWSER_DEMO
function browserStore(path,method,job){
  const key = 'roletrail-v1'
  const stored = localStorage.getItem(key)
  let rows = JSON.parse(stored || '[]')
  if(method==='GET' && !localStorage.getItem('roletrail-samples-v1')){
    if(!rows.length){
      rows = [
        ['Orbit Studio','Frontend Developer','Interview','21'],
        ['Juniper Labs','Software Engineering Intern','Applied','20'],
        ['Maple Works','React Developer','Offer','19'],
        ['Brightline','Product Engineer','Closed','18'],
        ['Fernbyte','Node.js Developer','Applied','16'],
        ['Cobalt Grove','Full Stack Intern','Interview','15'],
        ['Pinebridge Cloud','DevOps Intern','Applied','13'],
        ['Finch Systems','Backend Developer','Offer','11'],
        ['Nimbus Orchard','QA Engineer','Interview','09'],
        ['Copper Kite','UI Developer','Closed','07']
      ].map(([company,role,status,day])=>({
        _id:'sample-'+day,company,role,status,date:'2026-12-'+day
      }))
      localStorage.setItem(key,JSON.stringify(rows))
    }
    localStorage.setItem('roletrail-samples-v1','1')
  }
  if(method==='GET') return rows
  const id = path.slice(1) || crypto.randomUUID()
  const rest = rows.filter(row=>row._id!==id)
  if(path && rest.length===rows.length) throw Error('Application missing. Refresh and try again.')
  if(method==='DELETE'){
    localStorage.setItem(key,JSON.stringify(rest))
    return
  }
  if(!job.company.trim() || !job.role.trim()) throw Error('Enter a company and role.')
  const saved = {...job,company:job.company.trim(),role:job.role.trim(),_id:id}
  localStorage.setItem(key,JSON.stringify([saved,...rest]))
  return saved
}
async function api(path='',method='GET',job){
  if(demo) return browserStore(path,method,job)
  const response = await fetch('/api/jobs'+path,{
    method,headers:{'Content-Type':'application/json'},body:JSON.stringify(job)
  })
  if(response.status===204) return
  const data = await response.json()
  if(!response.ok) throw Error(data.error)
  return data
}

const paths = {
  brand:'M3 12 12 3l9 9M3 21l9-9 9 9',
  All:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
  Applied:'M3 10 21 3l-7 18-4-7-7-4ZM10 14 21 3',
  Interview:'M4 4h16v13H9l-5 4zM8 9h8M8 13h5',
  Offer:'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 14v6M7 21h10',
  Closed:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
  edit:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7',
  moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2',
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  plus:'M12 4v16M4 12h16'
}
function Icon({name}){
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>
}
function App(){
  const [dark,setDark] = useState(()=>localStorage.getItem('roletrail-theme')==='dark')
  useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light'
    localStorage.setItem('roletrail-theme',dark?'dark':'light')
  },[dark])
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
    <header><b><i><Icon name="brand"/></i>RoleTrail</b>
      <div><time><Icon name="calendar"/>{new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</time>
      <button aria-label="Toggle dark mode" aria-pressed={dark} onClick={()=>setDark(!dark)}><Icon name={dark?'sun':'moon'}/></button></div>
    </header>
    <main>
      <section><div><h1>My applications</h1><small>Track your job search from application to offer.</small></div>
      <button className="primary" disabled={busy} onClick={()=>{
        const today = new Date()
        today.setMinutes(today.getMinutes()-today.getTimezoneOffset())
        setError('')
        setDraft({company:'',role:'',date:today.toISOString().slice(0,10),status:'Applied'})
      }}><Icon name="plus"/>Add application</button></section>
      <nav aria-label="Filter by stage">{['All',...stages].map(s=><button key={s} className={s} aria-pressed={stage===s} onClick={()=>setStage(s)}>
        <i><Icon name={s}/></i>{s==='All'?'All applications':s}<strong>{s==='All'?jobs.length:jobs.filter(j=>j.status===s).length}</strong>
      </button>)}</nav>
      <article>
        <section><b>Application history <em>{visible.length}</em></b><div className="search"><Icon name="search"/><input type="search" aria-label="Search" placeholder="Search company or role" value={query} onChange={e=>setQuery(e.target.value)}/></div></section>
        <div className="columns"><div>Position & company</div><div>Stage</div><div>Date applied</div><div>Actions</div></div>
        {!draft && error && <p role="alert">{error}</p>}
        {!visible.length && <p>{busy?'Loading…':jobs.length?'No matching applications.':'Add your first application to start tracking your search.'}</p>}
        {visible.map(j=><div className="row" key={j._id}>
          <i className={stages[j.company.charCodeAt(0)%4]}>{j.company[0].toUpperCase()}</i>
          <div><b>{j.role}</b><small>{j.company}</small></div>
          <span className={j.status}>{j.status}</span>
          <time>{new Date(j.date+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</time>
          <div><button disabled={busy} onClick={()=>{setError('');setDraft(j)}}><Icon name="edit"/>Edit</button>
          <button aria-label="Delete" title={'Delete '+j.role+' at '+j.company} disabled={busy} onClick={()=>remove(j)}><Icon name="trash"/></button></div>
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
