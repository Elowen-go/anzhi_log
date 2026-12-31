import {ImageIcon} from '@sanity/icons/Image'
import {defineField, defineType} from 'sanity'

export const photo = defineType({
  name: 'photo',
  title: '图片记录',
  type: 'document',
  icon: ImageIcon,
  fields: [
    defineField({name: 'title', title: '标题', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: '网址别名', type: 'slug', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({
      name: 'image',
      title: '图片',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'altText', title: '替代文字', type: 'string', description: '简要描述图片内容，方便无障碍阅读。', validation: (rule) => rule.required()}),
    defineField({
      name: 'categoryRef',
      title: '分类',
      type: 'reference',
      to: [{type: 'photoCategory'}],
      description: '选择已有分类，也可以新建。分类名称和顺序可在“图片分类”中管理。',
      validation: (rule) => rule.required(),
    }),
    // Retain legacy values so older content remains readable during migration.
    defineField({name: 'category', title: '旧分类', type: 'string', hidden: true, readOnly: true}),
    defineField({name: 'takenAt', title: '拍摄日期', type: 'date'}),
    defineField({name: 'location', title: '拍摄地点', type: 'string'}),
    defineField({name: 'note', title: '备注', type: 'text', rows: 5}),
    defineField({name: 'sourceUrl', title: '图片来源网址', type: 'url', validation: (rule) => rule.uri({scheme: ['http', 'https']})}),
    defineField({name: 'sourceLabel', title: '来源名称', type: 'string'}),
  ],
  preview: {
    select: {title: 'title', categoryTitle: 'categoryRef.title', legacyCategory: 'category', media: 'image'},
    prepare: ({title, categoryTitle, legacyCategory, media}) => ({
      title,
      subtitle: categoryTitle || legacyCategory || '未分类',
      media,
    }),
  },
})
