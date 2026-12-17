import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Aperture, ArrowUpRight, ArrowLeft, Ticket, Clock3} from 'lucide-react'
import {schedule,occupied,open,seats,row,number,total,toggle,reserve,studentAllowed,limit,change,type Session,type Booking} from './domain'
import {Poster} from './Poster'
import './style.css'

const date=(start:number)=>new Date(start).toLocaleDateString('ru',{day:'numeric',month:'long'})
const money=(sum:number)=>sum.toLocaleString('ru')+' ₸'
const place=(s:number)=>row(s)+' ряд, место '+number(s)
function go(path:string){
  history.pushState(null,'',path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
function Program({shows,now}:{shows:Session[],now:number}){
  const [day,setDay]=useState(0)
  return <>
    <div className="heading"><h1>Сеансы</h1>
      <div className="dates">{[0,1,2].map(d=>{
        const start=shows[d*3].start
        return <button key={d} aria-pressed={day===d} onClick={()=>setDay(d)}>
          {d===0?'Сегодня':d===1?'Завтра':new Date(start).toLocaleDateString('ru',{weekday:'short'})}, {date(start)}
        </button>
      })}</div>
    </div>
    <div className="cards">{shows.slice(day*3,day*3+3).map(s=>
      <a className="card" key={s.id} href={'/session/'+s.id}>
        <Poster art={s.art}/>
        <h2>{s.film}</h2>
        <div className="line"><Clock3 size={17}/>{s.time}<span className="push">{open(s,now)?'Выбрать места':'Бронь закрыта'} <ArrowUpRight size={18}/></span></div>
      </a>)}</div>
  </>
}
function Hall({session:s,list,now,save}:{session:Session,list:Booking[],now:number,save:(b:Booking)=>void}){
  const [selection,set]=useState<number[]>([])
  const [students,setStudents]=useState<number[]>([])
  const [error,fail]=useState('')
  const busy=occupied(s,list,now)
  const available=open(s,now)
  function select(n:number){
    const next=toggle(selection,n,busy)
    fail(next===selection ? 'Не больше четырёх мест. Для дивана нужны два места.' : '')
    setStudents(students.filter(seat=>next.includes(seat)))
    set(next)
  }
  return <>
    <a href="/"><ArrowLeft size={18}/> Сеансы</a>
    <h1>{s.film}</h1><p>{date(s.start)} · {s.time}</p>
    <div className="layout"><section>
      <div className="screen">Экран</div>
      <div className="grid">{seats.map(n=>
        <button key={n} aria-label={place(n)+(row(n)===8?', диван':'')+(busy.has(n)?', занято':'')} aria-pressed={selection.includes(n)}
          className={busy.has(n)?'taken':''} disabled={!available||busy.has(n)}
          onClick={()=>select(n)}>{number(n)===1&&<small>{row(n)}</small>}{number(n)}</button>)}</div>
      <div className="legend"><span>Свободно</span><span>Выбрано</span><span>Занято</span></div>
      <p>Ряды 1–3 · 1 500 ₸　 4–7 · 2 500 ₸<br/>Ряд 8 · диваны по два места за 6 000 ₸</p>
    </section>
    <form onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      const result=reserve(s,selection,String(data.get('name')),String(data.get('phone')),read(),Date.now(),students)
      if(typeof result==='string') fail(result)
      else save(result)
    }}>
      <h2>Ваши места · {selection.length} из {limit}</h2>
      {studentAllowed(s) && available && <p className="discount">Студентам −30% на сеансы до 17:00</p>}
      {!selection.length && available && <p>Выберите от 1 до 4 мест</p>}
      {selection.map(n=><div className="ticket" key={n}>
        <div>{place(n)} <strong>{money(total([n],students))}</strong></div>
        {studentAllowed(s) && available && <label>
          <input type="checkbox" aria-label={'Студенческий, '+place(n)} checked={students.includes(n)}
            onChange={e=>setStudents(e.target.checked?[...students,n]:students.filter(id=>id!==n))}/>
          Студенческий
        </label>}
      </div>)}
      <h2>Итого　{money(total(selection,students))}</h2>
      {available?<><label>Имя<input name="name" autoComplete="name" required/></label>
        <label>Телефон<input type="tel" name="phone" autoComplete="tel" required/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="primary" disabled={!selection.length}>Забронировать</button></>:
        <p>Бронирование закрыто. Места можно забронировать минимум за 15 минут до начала.</p>}
    </form></div>
  </>
}
const key='luch.bookings.v1'
function read():Booking[]{
  return JSON.parse(localStorage.getItem(key)??'[]')
}
function TicketCard({b,now,detail,act}:{b:Booking,now:number,detail:boolean,act:(action:'pay'|'cancel')=>void}){
  const remaining=Math.ceil((b.deadline-now)/1000)
  const canCancel=change(b,'cancel',now)!==b
  return <article>
    <h2>{b.session.film}</h2>
    <p>{date(b.session.start)} · {b.session.time}</p>
    <p>{b.selection.map(n=>place(n)+(b.students?.includes(n)?' (студенческий)':'')).join(' · ')}</p>
    <strong>{money(total(b.selection,b.students))} · {b.status}</strong>
    {detail ? b.status==='Ожидает оплаты' && <>
      <p>До снятия брони {Math.floor(remaining/60)}:{String(remaining%60).padStart(2,'0')}</p>
      <button className="primary" onClick={()=>act('pay')}>Оплатить</button>
    </> : <div style={{marginTop:20}}>
      <a href={'/booking/'+b.id}>Открыть бронь</a>
      {canCancel&&<button onClick={()=>act('cancel')}>Отменить</button>}
    </div>}
  </article>
}
function App(){
  const [stored,update]=useState(read)
  function save(next:Booking[]){
    localStorage.setItem(key,JSON.stringify(next))
    update(next)
    time(Date.now())
  }
  useEffect(()=>{
    const refresh=()=>update(read())
    window.addEventListener('storage',refresh)
    return ()=>window.removeEventListener('storage',refresh)
  },[])
  const [path,route]=useState(location.pathname)
  const [now,time]=useState(Date.now)
  useEffect(()=>{
    const sync=()=>{route(location.pathname);time(Date.now());window.scrollTo(0,0)}
    const id=setInterval(()=>time(Date.now()),1000)
    window.addEventListener('popstate',sync)
    return ()=>{clearInterval(id);window.removeEventListener('popstate',sync)}
  },[])
  const shows=schedule(now)
  const session=shows.find(s=>path==='/session/'+s.id)
  const list=stored.map(b=>change(b,'tick',now))
  const current=list.find(b=>path==='/booking/'+b.id)
  const card=(b:Booking)=><TicketCard key={b.id} b={b} now={now} detail={!!current}
    act={action=>save(read().map(item=>item.id===b.id?change(item,action,Date.now()):item))}/>
  return <div onClick={e=>{
    const a=(e.target as HTMLElement).closest('a')
    if(a && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){e.preventDefault();go(a.pathname)}
  }}>
    <header><nav><a className="brand" href="/"><Aperture size={35} strokeWidth={2.6}/>луч</a>
      <a className={path==='/'||session?'active':''} href="/">Сеансы</a>
      <a className={path.startsWith('/booking')?'active':''} href="/bookings"><Ticket size={20}/>Мои брони</a>
    </nav></header>
    <main>{path==='/'?<Program shows={shows} now={now}/>:session?
      <Hall key={session.id} session={session} list={list} now={now} save={b=>{
        save([b,...read()])
        go('/booking/'+b.id)
      }}/>:
      current?<><h1>Бронь</h1>{card(current)}<a href="/bookings">Мои брони</a></>:
      path==='/bookings'?<><h1>Мои брони</h1>{list.length?list.map(card):<p>У вас пока нет броней.</p>}</>:
      <><h2>Страница не найдена</h2><a href="/">К сеансам</a></>}</main>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
