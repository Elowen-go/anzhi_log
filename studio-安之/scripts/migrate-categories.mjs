import {createHash} from 'node:crypto'
import {mkdir, writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const definitions = [
  {contentType: 'article', categoryType: 'articleCategory', defaults: ['技术', '随笔', '设计']},
  {contentType: 'photo', categoryType: 'photoCategory', defaults: ['自然', '日常', '城市', '插画']},
]

export function planCategoryMigration(documents) {
  const creates = []
  const patches = []
  for (const {contentType, categoryType, defaults} of definitions) {
    const existing = documents.filter(document =>
      document._type === categoryType && !document._id.startsWith('drafts.') && !document._id.startsWith('versions.'),
    )
    const byTitle = new Map(existing.map(document => [document.title, document._id]))
    const byId = new Map(existing.map(document => [document._id, document]))
    const content = documents.filter(document =>
      document._type === contentType && !document._id.startsWith('versions.') && !document.categoryRef?._ref && typeof document.category === 'string' && document.category.trim(),
    )
    const titles = [...new Set([...defaults, ...content.map(document => document.category)])]
    for (const [index, title] of titles.entries()) {
      if (byTitle.has(title)) continue
      const id = `${categoryType}-${createHash('sha256').update(title).digest('hex').slice(0, 24)}`
      if (!byId.has(id)) creates.push({_id: id, _type: categoryType, title, order: (index + 1) * 10})
      byTitle.set(title, id)
    }
    for (const document of content) {
      patches.push({id: document._id, revision: document._rev, categoryRef: {_type: 'reference', _ref: byTitle.get(document.category)}})
    }
  }
  return {creates, patches}
}

async function migrate() {
  const {getCliClient} = await import('sanity/cli')
  const client = getCliClient({
    apiVersion: '2026-12-25',
    useCdn: false,
    proxy: process.env.HTTPS_PROXY || process.env.HTTP_PROXY || undefined,
    timeout: 30000,
  })
  const documents = await client.fetch('*[_type in ["article", "photo", "articleCategory", "photoCategory"]]', {}, {perspective: 'raw'})
  const plan = planCategoryMigration(documents)
  console.log(JSON.stringify({
    categoriesToCreate: plan.creates.map(({_type, title}) => ({type: _type, title})),
    contentToLink: plan.patches.map(patch => ({id: patch.id, categoryId: patch.categoryRef._ref})),
  }, null, 2))
  if (!process.argv.includes('--apply')) {
    console.log('Dry run only. Pass --apply to save these changes.')
    return
  }
  if (!plan.creates.length && !plan.patches.length) {
    console.log('All categories are already migrated.')
    return
  }
  if (!client.config().token) throw new Error('Use sanity exec --with-user-token to apply the migration.')
  const backupDirectory = resolve('work/backups')
  await mkdir(backupDirectory, {recursive: true})
  const backupFile = resolve(backupDirectory, `categories-${new Date().toISOString().replaceAll(':', '-')}.json`)
  await writeFile(backupFile, JSON.stringify({documents, plan}, null, 2), {flag: 'wx'})
  let transaction = client.transaction()
  for (const category of plan.creates) transaction = transaction.createIfNotExists(category)
  for (const patch of plan.patches) {
    transaction = transaction.patch(patch.id, builder => builder.ifRevisionId(patch.revision).set({categoryRef: patch.categoryRef}))
  }
  await transaction.commit()
  console.log(`Migration complete. Backup: ${backupFile}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  migrate().catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
}
