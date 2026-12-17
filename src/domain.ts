import program from './sessions.json'

export type Seat = number
export const seats = Array.from({length:80}, (_,i)=>i+1)
export const row = (s:Seat) => Math.ceil(s/10)
export const number = (s:Seat) => (s-1)%10+1
export const limit = 4
export function group(s:Seat){
  if(row(s)!==8) return [s]
  const left = s%2 ? s : s-1
  return [left,left+1]
}
export const studentAllowed = (session:Session) => new Date(session.start).getHours()<17
export const total = (selection:Seat[],students:Seat[]=[]) => selection.reduce((sum,s)=>{
  const price = row(s)<=3 ? 1500 : row(s)<=7 ? 2500 : 3000
  return sum + (students.includes(s) ? price*70/100 : price)
},0)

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
  id:string, session:Session, selection:Seat[], students?:Seat[], name:string, phone:string,
  deadline:number, status:'Ожидает оплаты'|'Оплачена'|'Истекла'|'Отменена'
}
const quarter = 900000
export const open = (session:Session,now:number)=>session.start-now>=quarter
export function toggle(selection:Seat[],s:Seat,busy:Set<Seat>){
  const unit=group(s)
  if(selection.includes(s)) return selection.filter(n=>!unit.includes(n))
  if(selection.length+unit.length>limit || unit.some(n=>busy.has(n))) return selection
  return [...selection,...unit].sort((a,b)=>a-b)
}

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
  const result = new Set(session.taken.flatMap(group))
  for(const b of list){
    const status = change(b,'tick',now).status
    if(b.session.id===session.id && (status==='Оплачена'||status==='Ожидает оплаты'))
      b.selection.flatMap(group).forEach(s=>result.add(s))
  }
  return result
}
export function reserve(session:Session,selection:Seat[],name:string,phone:string,list:Booking[],now:number,students:Seat[]=[]):Booking|string{
  if(!open(session,now)) return 'Бронирование закрыто'
  if(!selection.length || selection.length>limit || new Set(selection).size!==selection.length)
    return 'Выберите от 1 до 4 мест'
  if(selection.some(s=>group(s).some(n=>!selection.includes(n))))
    return 'Диваны продаются только парами'
  if(students.length && (!studentAllowed(session) || students.some(n=>!selection.includes(n))))
    return 'Проверьте студенческие билеты'
  const busy=occupied(session,list,now)
  if(selection.some(s=>!seats.includes(s)||busy.has(s))) return 'Выберите свободные места'
  if(!name.trim()) return 'Введите имя'
  if(!/^\+?[0-9 ()-]+$/.test(phone.trim()) || !/^\d{7,15}$/.test(phone.replace(/\D/g,'')))
    return 'Введите телефон из 7–15 цифр'
  return {id:crypto.randomUUID(),session,selection,students,name:name.trim(),phone:phone.trim(),
    deadline:now+quarter,status:'Ожидает оплаты'}
}
