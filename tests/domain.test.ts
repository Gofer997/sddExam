import {test,expect} from 'vitest'
import {schedule,seats,total} from '../src/domain'

const now = +new Date(2026,11,31,9)
const session = schedule(now)[0]
test('Расписание и зал',()=>{
  const shows = schedule(now)
  expect(new Set(shows.map(s=>s.id)).size).toBe(9)
  expect(new Set(shows.map(s=>new Date(s.start).toDateString())).size).toBe(3)
  expect(seats.length).toBe(80)
  for(const s of shows){
    expect(s.taken.length).toBeGreaterThan(0)
    expect(s.taken.every(n=>seats.includes(n))).toBe(true)
  }
})
test('Тарифы на границах рядов',()=>{
  expect(total([1,21,31,61])).toBe(8000)
})

import {reserve,change,occupied,toggle,type Booking} from '../src/domain'
const book=(selection=[1],at=now,list:Booking[]=[])=>reserve(session,selection,'Ира','1234567',list,at)
const first=book() as Booking
const busy=(b:Booking,at=now)=>occupied(session,[b],at).has(1)
test('Размер группы',()=>{
  expect(typeof book([])).toBe('string')
  expect(typeof first).toBe('object')
  const four=[1,2,4,5]
  expect(typeof book(four)).toBe('object')
  expect(toggle(four,8,new Set())).toEqual(four)
  expect(total(toggle(four,8,new Set()))).toBe(total(four))
  expect(typeof book([...four,8])).toBe('string')
  expect(typeof book([1,1])).toBe('string')
})
test('Конечные статусы не меняются',()=>{
  for(const b of [change(first,'cancel',now),change(first,'tick',first.deadline)]){
    for(const action of ['pay','cancel','tick'] as const){
      expect(change(b,action,first.deadline)).toBe(b)
      expect(busy(b,first.deadline)).toBe(false)
    }
  }
})
test('Последняя четверть часа',()=>{
  expect(typeof book([1],session.start-900000)).toBe('object')
  expect(typeof book([1],session.start-899000)).toBe('string')
})
test('Оплата на границе срока',()=>{
  const paid=change(first,'pay',now+899000)
  expect(paid.status).toBe('Оплачена')
  expect(busy(paid,first.deadline)).toBe(true)
  const expired=change(first,'pay',first.deadline)
  expect(expired.status).toBe('Истекла')
  expect(busy(first,first.deadline)).toBe(false)
  expect(change(expired,'cancel',first.deadline)).toBe(expired)
})
test('Час до показа',()=>{
  const paid=change(first,'pay',now)
  expect(busy(change(paid,'cancel',session.start-3600000))).toBe(false)
  expect(change(paid,'cancel',session.start-3599000)).toBe(paid)
  expect(change(paid,'pay',now)).toBe(paid)
})
test('Две брони на сеанс',()=>{
  expect(typeof book([1],now,[first])).toBe('string')
  expect(typeof book([2],now,[first])).toBe('object')
  expect(typeof book([3])).toBe('string')
  expect(toggle([],3,occupied(session,[],now))).toEqual([])
  expect(occupied(schedule(now)[1],[first],now).has(1)).toBe(false)
})
test('Отмена перед показом',()=>{
  const late=book([1],session.start-900000) as Booking
  const at=session.start-60000
  const cancelled=change(late,'cancel',at)
  expect(change(cancelled,'pay',at).status).toBe('Отменена')
  expect(busy(cancelled,at)).toBe(false)
})
test('Проверка контактов',()=>{
  for(const [name,phone] of [[' ','1234567'],['Ира','123456'],['Ира','1234567890123456']])
    expect(typeof reserve(session,[1],name,phone,[],now)).toBe('string')
})

test('Граница студенческого тарифа',()=>{
  for(const time of ['16:59','17:00','18:00']){
    const [h,m]=time.split(':').map(Number)
    const show={...session,time,start:new Date(now).setHours(h,m)}
    const result=reserve(show,[1],'Ира','1234567',[],now,[1])
    if(time==='16:59'){
      expect(typeof result).toBe('object')
      expect(total([1],(result as Booking).students)).toBe(1050)
    }else{
      expect(typeof result).toBe('string')
      expect(typeof reserve(show,[1],'Ира','1234567',[],now)).toBe('object')
      expect(total([1])).toBe(1500)
    }
  }
  expect(total([31],[31])).toBe(1750)
})
test('Разные билеты на диване',()=>{
  const result=reserve(session,[71,72],'Ира','1234567',[],now,[71])
  const saved:Booking=JSON.parse(JSON.stringify(result))
  expect(saved.students).toEqual([71])
  expect(total(saved.selection,saved.students)).toBe(5100)
  expect(total(saved.selection)).toBe(6000)
  expect(total(saved.selection,[71,72])).toBe(4200)
})
test('Продажа целого дивана',()=>{
  for(let left=71;left<80;left+=2){
    const pair=[left,left+1]
    for(const n of pair){
      expect(toggle([],n,new Set())).toEqual(pair)
      expect(toggle(pair,n,new Set())).toEqual([])
      expect(typeof book([n])).toBe('string')
    }
  }
  expect(typeof book([71,72,73,74])).toBe('object')
  expect(typeof book([72,73])).toBe('string')
})
test('Диван не помещается или занят',()=>{
  const three=[1,2,4]
  expect(toggle(three,72,new Set())).toEqual(three)
  expect(typeof book([...three,71,72])).toBe('string')
  const taken=occupied(session,[],now)
  expect([taken.has(77),taken.has(78)]).toEqual([true,true])
  expect(toggle([],77,taken)).toEqual([])
  expect(typeof book([77,78])).toBe('string')
  const legacy={...first,selection:[71]}
  expect(occupied(session,[legacy],now).has(72)).toBe(true)
})
test('Освобождение дивана',()=>{
  const sofa=book([71,72]) as Booking
  expect(typeof book([71,72],now,[sofa])).toBe('string')
  for(const action of ['cancel','tick'] as const){
    const at=action==='cancel'?now:sofa.deadline
    const after=change(sofa,action,at)
    expect(typeof book([71,72],at,[after])).toBe('object')
  }
})
