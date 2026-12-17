import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try {
  const p=await browser.newPage({viewport:{width:320,height:740}})
  p.setDefaultTimeout(5000)
  await p.clock.install({time:new Date(2026,11,17,9)})
  await p.goto('http://127.0.0.1:4173/')
  const check=async()=>{
    const width=await p.evaluate(()=>document.documentElement.scrollWidth)
    assert.equal(width,320)
    let named=0
    for(const role of ['button','link','textbox','checkbox']){
      named+=await p.getByRole(role,{name:/\S/}).count()
    }
    assert.equal(named,await p.locator('a,button,input').count())
    console.log(new URL(p.url()).pathname.split('/')[1]||'home',width,named)
  }
  const seats=p.locator('.grid button')
  const choose=async()=>{
    await p.locator('.dates button').nth(1).click()
    await p.locator('.card').first().click()
    await seats.first().waitFor()
  }
  const submit=async()=>{
    await p.getByLabel('Имя').fill('Тест')
    await p.getByLabel('Телефон').fill('1234567')
    await p.getByText('Забронировать').click()
    await p.getByText('Оплатить').waitFor()
  }
  await p.locator('.card').first().waitFor()
  await check()
  await p.context().setOffline(true)
  await choose()
  assert.equal(await seats.count(),80)
  await check()
  // Playwright clock замещает performance.now, для замеров берём часы Node.
  const times=[]
  for(let i=0;i<10;i++){
    const start=performance.now()
    await seats.first().click()
    assert.equal(await seats.first().getAttribute('aria-pressed'),String(i%2===0))
    times.push(Math.ceil(performance.now()-start))
  }
  console.log('ms',times)
  assert.ok(Math.max(...times)<=200)
  const sofa=seats.nth(70)
  await sofa.click()
  const discount=p.getByRole('checkbox').first()
  await discount.check()
  await seats.nth(71).click()
  assert.equal(await p.getByRole('checkbox').count(),0)
  await sofa.click()
  assert.equal(await discount.isChecked(),false)
  await discount.check()
  await p.getByText(/Итого\s+5\s100/).waitFor()
  await check()
  await submit()
  await check()
  await p.getByText('Оплатить').click()
  await p.getByText(/Оплачена/).waitFor()
  console.log('offline OK')
  await p.context().setOffline(false)
  await p.reload()
  await p.getByText(/Оплачена/).waitFor()
  const mixed=async()=>{
    assert.match(await p.locator('article').innerText(),/место 1 \(студенческий\) · 8 ряд, место 2\s+5\s100/)
  }
  await mixed()
  await p.locator('nav').getByText('Мои брони').click()
  await check()
  await mixed()
  await p.getByText('Отменить').click()
  await p.getByText(/Отменена/).waitFor()
  await p.getByText('Сеансы').click()
  await choose()
  await sofa.click()
  await submit()
  await p.clock.fastForward(600000)
  await p.reload()
  await p.getByText(/До снятия брони (4:|5:00)/).waitFor()
  await p.clock.fastForward(300000)
  await p.getByText(/Истекла/).waitFor()
  assert.equal(await p.getByText('Оплатить').count(),0)
  await p.getByText('Сеансы').click()
  await p.locator('.card').nth(1).click()
  await seats.first().click()
  assert.equal(await p.getByRole('checkbox').count(),0)
  await seats.nth(1).click()
  await seats.nth(2).click()
  await sofa.click()
  assert.equal(await p.locator('.grid [aria-pressed=true]').count(),3)
  await p.getByRole('alert').waitFor()
  console.log('mixed tickets, reload, cancellation, expiry, evening and limit OK')
} finally {
  await browser.close()
}
