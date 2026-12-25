import {LinkIcon} from '@sanity/icons/Link'
import {defineField, defineType} from 'sanity'

export const friend = defineType({
  name: 'friend',
  title: '友链',
  type: 'document',
  icon: LinkIcon,
  fields: [
    defineField({name: 'name', title: '网站名称', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'url', title: '网站地址', type: 'url', validation: (rule) => rule.required().uri({scheme: ['http', 'https']})}),
    defineField({name: 'description', title: '网站介绍', type: 'text', rows: 3, validation: (rule) => rule.required().max(180)}),
    defineField({name: 'category', title: '分类', type: 'string', options: {list: [{title: '个人博客', value: '个人博客'}, {title: '技术文档', value: '技术文档'}, {title: '数字生活', value: '数字生活'}, {title: '其他', value: '其他'}]}}),
    defineField({name: 'avatar', title: '网站图标', type: 'image', options: {hotspot: true}}),
    defineField({name: 'order', title: '显示顺序', type: 'number'}),
    defineField({name: 'isVisible', title: '显示在网站上', type: 'boolean', initialValue: true}),
  ],
  preview: {select: {title: 'name', subtitle: 'url', media: 'avatar'}},
})
