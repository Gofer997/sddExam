import program from './sessions.json'

export type Seat = number
export const seats = Array.from({length:80}, (_,i)=>i+1)
export const row = (s:Seat) => Math.ceil(s/10)
export const number = (s:Seat) => (s-1)%10+1
export const total = (selection:Seat[]) => selection.reduce((sum,s)=>
  sum + (row(s)<=3 ? 1500 : row(s)<=7 ? 2500 : 3000),0)

export function schedule(now:number) {
  return program.map(({day,film,time,taken},index)=>{
    const date = new Date(now)
    const [h,m] = time.split(':').map(Number)
    date.setDate(date.getDate()+day)
    date.setHours(h,m,0,0)
    return {id:String(+date),start:+date,film,time,taken,art:index%3}
  })
}
export type Session = ReturnType<typeof schedule>[number]

export type Booking = {
  id:string, session:Session, selection:Seat[], name:string, phone:string,
  deadline:number, status:'Ожидает оплаты'|'Оплачена'|'Истекла'|'Отменена'
}
const quarter = 900000
export const open = (session:Session,now:number)=>session.start-now>=quarter
export const toggle = (selection:Seat[],s:Seat,occupied:Set<Seat>) =>
  selection.includes(s) ? selection.filter(n=>n!==s) :
  selection.length>=6 || occupied.has(s) ? selection : [...selection,s].sort((a,b)=>a-b)

export function change(b:Booking,action:'tick'|'pay'|'cancel',now:number):Booking {
  if(b.status==='Ожидает оплаты'){
    if(now>=b.deadline) return {...b,status:'Истекла'}
    if(action==='pay') return {...b,status:'Оплачена'}
    if(action==='cancel') return {...b,status:'Отменена'}
  }
  if(b.status==='Оплачена' && action==='cancel' && b.session.start-now>=3600000)
    return {...b,status:'Отменена'}
  return b
}
export function occupied(session:Session,list:Booking[],now:number){
  const result = new Set(session.taken)
  for(const b of list){
    const status = change(b,'tick',now).status
    if(b.session.id===session.id && (status==='Оплачена'||status==='Ожидает оплаты'))
      b.selection.forEach(s=>result.add(s))
  }
  return result
}
export function reserve(session:Session,selection:Seat[],name:string,phone:string,list:Booking[],now:number):Booking|string{
  if(!open(session,now)) return 'Бронирование закрыто'
  if(!selection.length || selection.length>6 || new Set(selection).size!==selection.length)
    return 'Выберите от 1 до 6 мест'
  const busy=occupied(session,list,now)
  if(selection.some(s=>!seats.includes(s)||busy.has(s))) return 'Выберите свободные места'
  if(!name.trim()) return 'Введите имя'
  if(!/^\+?[0-9 ()-]+$/.test(phone.trim()) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')))
    return 'Введите телефон из 7–15 цифр'
  return {id:crypto.randomUUID(),session,selection,name:name.trim(),phone:phone.trim(),
    deadline:now+quarter,status:'Ожидает оплаты'}
}
