import assert from 'node:assert/strict'
import test from 'node:test'
import {planCategoryMigration} from './migrate-categories.mjs'

test('links published content and drafts without changing old categories', () => {
  const documents = [
    {_id: 'article-1', _type: 'article', _rev: 'one', category: '技术'},
    {_id: 'drafts.article-1', _type: 'article', _rev: 'two', category: '算法'},
    {_id: 'photo-1', _type: 'photo', _rev: 'three', category: '插画'},
  ]
  const snapshot = structuredClone(documents)
  const {creates, patches} = planCategoryMigration(documents)
  assert.equal(creates.length, 8)
  assert.equal(patches.length, 3)
  for (const patch of patches) {
    const original = documents.find(document => document._id === patch.id)
    const category = creates.find(document => document._id === patch.categoryRef._ref)
    assert.equal(category.title, original.category)
    assert.equal(category._type, original._type === 'article' ? 'articleCategory' : 'photoCategory')
    assert.equal(patch.revision, original._rev)
  }
  assert.deepEqual(documents, snapshot)
})

test('reuses published categories, keeps the two category collections separate, and is idempotent', () => {
  const documents = [
    {_id: 'existing', _type: 'articleCategory', title: '技术', order: 99},
    {_id: 'article-1', _type: 'article', _rev: 'one', category: '技术'},
    {_id: 'photo-1', _type: 'photo', _rev: 'two', category: '技术'},
  ]
  const {creates, patches} = planCategoryMigration(documents)
  assert.equal(patches[0].categoryRef._ref, 'existing')
  assert.notEqual(patches[1].categoryRef._ref, 'existing')
  const migrated = [...documents, ...creates].map(document => ({
    ...document,
    ...(patches.find(patch => patch.id === document._id) ? {categoryRef: patches.find(patch => patch.id === document._id).categoryRef} : {}),
  }))
  assert.deepEqual(planCategoryMigration(migrated), {creates: [], patches: []})
})

test('does not overwrite references or link content to draft categories', () => {
  const documents = [
    {_id: 'drafts.unpublished', _type: 'articleCategory', title: '技术'},
    {_id: 'linked', _type: 'article', category: '技术', categoryRef: {_type: 'reference', _ref: 'custom'}},
    {_id: 'new', _type: 'article', _rev: 'one', category: '技术'},
    {_id: 'versions.release.article', _type: 'article', _rev: 'two', category: '技术'},
  ]
  const {patches} = planCategoryMigration(documents)
  assert.equal(patches.length, 1)
  assert.equal(patches[0].id, 'new')
  assert.notEqual(patches[0].categoryRef._ref, 'drafts.unpublished')
})
