import {DocumentIcon} from '@sanity/icons/Document'
import {defineArrayMember, defineField, defineType} from 'sanity'

export const project = defineType({
  name: 'project',
  title: '项目',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    defineField({name: 'title', title: '项目名称', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'slug', title: '网址别名', type: 'slug', options: {source: 'title'}, validation: (rule) => rule.required()}),
    defineField({name: 'subtitle', title: '副标题', type: 'string'}),
    defineField({name: 'summary', title: '简介', type: 'text', rows: 3, validation: (rule) => rule.required().max(220)}),
    defineField({
      name: 'status',
      title: '项目状态',
      type: 'string',
      options: {list: [{title: '进行中', value: '进行中'}, {title: '已完成', value: '已完成'}, {title: '展示中', value: '展示中'}]},
      initialValue: '展示中',
    }),
    defineField({name: 'tags', title: '标签', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({
      name: 'artworkStyle',
      title: '封面样式',
      type: 'string',
      options: {list: [{title: '手记', value: 'journal'}, {title: '链接', value: 'links'}, {title: '色彩', value: 'palette'}]},
      initialValue: 'journal',
    }),
    defineField({name: 'cover', title: '项目图片', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'links',
      title: '项目地址',
      type: 'array',
      of: [defineArrayMember({
        type: 'object',
        fields: [
          defineField({name: 'label', title: '链接名称', type: 'string', validation: (rule) => rule.required()}),
          defineField({name: 'url', title: '网址', type: 'url', validation: (rule) => rule.required().uri({scheme: ['http', 'https']})}),
        ],
        preview: {select: {title: 'label', subtitle: 'url'}},
      })],
    }),
    defineField({
      name: 'body',
      title: '项目介绍',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
    }),
    defineField({name: 'publishedAt', title: '展示日期', type: 'date'}),
  ],
  preview: {select: {title: 'title', subtitle: 'status', media: 'cover'}},
})
