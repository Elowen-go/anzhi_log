import {TagIcon} from '@sanity/icons/Tag'
import {defineField, defineType} from 'sanity'

function defineCategory(name: 'articleCategory' | 'photoCategory', title: string) {
  return defineType({
    name,
    title,
    type: 'document',
    icon: TagIcon,
    fields: [
      defineField({
        name: 'title',
        title: '分类名称',
        type: 'string',
        validation: (rule) => rule.required().max(40).custom(async (value, context) => {
          if (!value) return true
          if (value !== value.trim() || !value.trim()) return '名称首尾不能有空格，也不能只填写空格。'
          if (value === '全部' || value.toLowerCase() === 'all') return '“全部”用于前台显示所有内容，请换一个分类名称。'
          const id = context.document?._id.replace(/^drafts\./, '')
          const duplicate = await context.getClient({apiVersion: '2026-12-25'}).fetch<boolean>(
            'count(*[_type == $type && lower(title) == lower($title) && !(_id in $ids)]) > 0',
            {type: name, title: value, ids: id ? [id, `drafts.${id}`] : []},
            {perspective: 'raw'},
          )
          return duplicate ? '已经有同名分类，请直接使用已有分类。' : true
        }),
      }),
      defineField({
        name: 'order',
        title: '显示顺序',
        type: 'number',
        description: '数字越小越靠前；相同时按名称排列。',
        initialValue: 0,
        validation: (rule) => rule.integer().min(0),
      }),
    ],
    orderings: [{
      title: '显示顺序',
      name: 'displayOrder',
      by: [{field: 'order', direction: 'asc'}, {field: 'title', direction: 'asc'}],
    }],
    preview: {
      select: {title: 'title', order: 'order'},
      prepare: ({title, order}) => ({title, subtitle: `显示顺序：${order ?? 0}`}),
    },
  })
}

export const articleCategory = defineCategory('articleCategory', '文章分类')
export const photoCategory = defineCategory('photoCategory', '图片分类')
