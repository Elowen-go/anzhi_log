import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import test from 'node:test'
import {evaluate, parse} from 'groq-js'

const source = await readFile(new URL('../../anzhi_log_app/src/lib/sanity-content.ts', import.meta.url), 'utf8')
async function query(name, dataset) {
  const match = source.match(new RegExp('const ' + name + ' = defineQuery\\(`([\\s\\S]*?)`\\);'))
  assert.ok(match, `Missing query ${name}`)
  return (await evaluate(parse(match[1]), {dataset})).get()
}

test('category references follow renames while old content keeps its original category', async () => {
  const dataset = [
    {_id: 'article-category', _type: 'articleCategory', title: '算法'},
    {_id: 'photo-category', _type: 'photoCategory', title: '旅行'},
    {_id: 'article', _type: 'article', slug: {current: 'article'}, category: '技术', categoryRef: {_ref: 'article-category'}},
    {_id: 'legacy-article', _type: 'article', slug: {current: 'old'}, category: '随笔'},
    {_id: 'photo', _type: 'photo', slug: {current: 'photo'}, category: '自然', categoryRef: {_ref: 'photo-category'}},
    {_id: 'legacy-photo', _type: 'photo', slug: {current: 'old-photo'}, category: '插画'},
  ]
  assert.deepEqual(new Set((await query('ARTICLES_QUERY', dataset)).map(item => item.category)), new Set(['算法', '随笔']))
  assert.deepEqual(new Set((await query('PHOTOS_QUERY', dataset)).map(item => item.category)), new Set(['旅行', '插画']))
  dataset[0].title = '计算机算法'
  dataset[1].title = '旅途'
  assert.ok((await query('ARTICLES_QUERY', dataset)).some(item => item.category === '计算机算法'))
  assert.ok((await query('PHOTOS_QUERY', dataset)).some(item => item.category === '旅途'))
})

test('each category collection keeps its own order, including categories with no content', async () => {
  const dataset = [
    {_id: 'a2', _type: 'articleCategory', title: '阅读', order: 20},
    {_id: 'p2', _type: 'photoCategory', title: '植物', order: 40},
    {_id: 'a1', _type: 'articleCategory', title: '算法', order: 10},
    {_id: 'p1', _type: 'photoCategory', title: '旅行', order: 30},
  ]
  assert.deepEqual((await query('ARTICLE_CATEGORIES_QUERY', dataset)).map(item => item.title), ['算法', '阅读'])
  assert.deepEqual((await query('PHOTO_CATEGORIES_QUERY', dataset)).map(item => item.title), ['旅行', '植物'])
})
