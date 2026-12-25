import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'

const articleBody = [
  defineArrayMember({
    type: 'block',
    styles: [
      {title: '正文', value: 'normal'},
      {title: '二级标题', value: 'h2'},
      {title: '三级标题', value: 'h3'},
      {title: '引用', value: 'blockquote'},
    ],
    lists: [
      {title: '无序列表', value: 'bullet'},
      {title: '编号列表', value: 'number'},
    ],
    marks: {
      decorators: [
        {title: '加粗', value: 'strong'},
        {title: '斜体', value: 'em'},
        {title: '行内代码', value: 'code'},
      ],
      annotations: [
        defineField({
          name: 'link',
          title: '链接',
          type: 'object',
          fields: [
            defineField({
              name: 'href',
              title: '地址',
              type: 'url',
              validation: (rule) => rule.required().uri({scheme: ['http', 'https', 'mailto']}),
            }),
            defineField({name: 'openInNewTab', title: '新标签页打开', type: 'boolean', initialValue: true}),
          ],
        }),
      ],
    },
  }),
  defineArrayMember({type: 'articleImage'}),
  defineArrayMember({type: 'codeBlock'}),
]

export const article = defineType({
  name: 'article',
  title: '文章',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({name: 'title', title: '标题', type: 'string', validation: (rule) => rule.required()}),
    defineField({
      name: 'slug',
      title: '网址别名',
      type: 'slug',
      options: {source: 'title', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'excerpt', title: '摘要', type: 'text', rows: 3, validation: (rule) => rule.required().max(220)}),
    defineField({
      name: 'category',
      title: '分类',
      type: 'string',
      options: {list: [{title: '技术', value: '技术'}, {title: '随笔', value: '随笔'}, {title: '设计', value: '设计'}]},
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'tags', title: '标签', type: 'array', of: [defineArrayMember({type: 'string'})]}),
    defineField({name: 'publishedAt', title: '发布时间', type: 'datetime', validation: (rule) => rule.required()}),
    defineField({
      name: 'isPinned',
      title: '首页置顶',
      type: 'boolean',
      description: '开启后，这篇文章会显示在首页置顶位置。',
      initialValue: false,
    }),
    defineField({name: 'readingMinutes', title: '预计阅读分钟', type: 'number', validation: (rule) => rule.min(1).max(120)}),
    defineField({
      name: 'cover',
      title: '文章配图',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'altText', title: '替代文字', type: 'string'}),
        defineField({name: 'caption', title: '图片说明', type: 'string'}),
      ],
    }),
    defineField({name: 'body', title: '正文', type: 'array', of: articleBody, validation: (rule) => rule.required().min(1)}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'category', media: 'cover'},
  },
})
