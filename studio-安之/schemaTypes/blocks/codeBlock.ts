import {defineField, defineType} from 'sanity'

export const codeBlock = defineType({
  name: 'codeBlock',
  title: '代码块',
  type: 'object',
  fields: [
    defineField({
      name: 'language',
      title: '语言',
      type: 'string',
      options: {
        list: [
          {title: 'JavaScript', value: 'javascript'},
          {title: 'TypeScript', value: 'typescript'},
          {title: 'HTML', value: 'html'},
          {title: 'CSS', value: 'css'},
          {title: 'JSON', value: 'json'},
          {title: 'Shell', value: 'bash'},
          {title: '纯文本', value: 'text'},
        ],
      },
      initialValue: 'javascript',
    }),
    defineField({
      name: 'code',
      title: '代码',
      type: 'text',
      rows: 12,
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {title: 'language', subtitle: 'code'},
  },
})
