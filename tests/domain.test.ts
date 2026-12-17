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
  expect(total([1,21,31,61,71])).toBe(11000)
})
