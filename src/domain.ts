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
