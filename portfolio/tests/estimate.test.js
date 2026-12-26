// The estimate a client sees has to follow the price list exactly.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { empty, choose, setPage, addons, total, days, lines, pagePrice, full, paidPages, WEBSITES } from '../estimate/rules.js'

test('each website starts at its own price', () => {
  assert.deepEqual(WEBSITES.map(w => total(choose(empty, w.id))), [350, 700, 1600])
})
test('a business website includes five pages, and the dearest ones use those places', () => {
  const s = choose(empty, 'business'), more = { ...s, pages: [...s.pages, 'faq'] }
  assert.equal(pagePrice(s, 'faq'), 75); assert.equal(total(more), 1675)
  assert.deepEqual(paidPages(more).map(p => p.price), [75])
  assert.equal(pagePrice({ ...s, pages: ['about'] }, 'services'), 0)
})
test('a second language is counted for every page', () => {
  assert.equal(total({ ...choose(empty, 'landing'), language: 'both' }), 850)
  assert.equal(total({ ...choose(empty, 'business'), language: 'both' }), 1600 + 5 * 150)
})
test('add-ons and extra pages add to the price and the time', () => {
  const s = { ...choose(empty, 'landing'), pages: ['services', 'about'], add: ['form', 'calendar'] }
  assert.equal(total(s), 700 + 125 + 75 + 50 + 100); assert.deepEqual(days(s), [5 + 2 + 2, 8 + 4 + 3]); assert.ok(full(s))
})
test('something else is a quote, never a price', () => {
  const s = choose({ ...empty, add: ['form'], language: 'both' }, 'quote')
  assert.equal(lines(s).length, 0); assert.equal(total(s), 0)
})
test('changing the website clears pages that belonged to the last one', () => {
  assert.deepEqual(choose(choose(empty, 'business'), 'small').pages, [])
})
test('one form is never charged twice', () => {
  const form = { ...choose(empty, 'landing'), add: ['form'] }, both = setPage(form, 'contact', true)
  assert.equal(total(form), 750); assert.equal(total(both), 825); assert.deepEqual(both.add, [])
  assert.equal(total({ ...both, add: ['form'] }), 875); assert.equal(addons(both)[0].name, 'Second inquiry form')
  assert.equal(total(choose(form, 'business')), 1600) // its Contact page has the form
  assert.deepEqual(setPage(form, 'about', true).add, ['form'])
})
