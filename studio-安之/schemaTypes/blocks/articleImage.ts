import {defineField, defineType} from 'sanity'

export const articleImage = defineType({
  name: 'articleImage',
  title: '文章图片',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: '图片',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'altText',
      title: '替代文字',
      type: 'string',
      description: '简要描述图片内容，方便无障碍阅读。',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'caption', title: '图片说明', type: 'string'}),
  ],
  preview: {
    select: {title: 'caption', media: 'image'},
  },
})
