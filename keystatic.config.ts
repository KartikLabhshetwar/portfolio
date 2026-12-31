import { config, collection, fields } from '@keystatic/core';

export default config({
  storage: { kind: 'local' }, // GitHub mode deferred (see Task 10 docs)
  collections: {
    blog: collection({
      label: 'Blog',
      slugField: 'title',
      path: 'src/content/blog/*',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        description: fields.text({ label: 'Description', multiline: true }),
        pubDate: fields.date({ label: 'Publish date', defaultValue: { kind: 'today' } }),
        draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
        image: fields.text({
          label: 'Link preview image',
          description: 'Optional. Path to a 1200x630 PNG or JPG in public, for example /blog/my-post/og.jpg. Leave empty for the default.',
          validation: {
            pattern: { regex: /^(\/[\w/-]+\.(png|jpe?g))?$/, message: 'Use a path such as /blog/my-post/og.jpg, or leave it empty' },
          },
        }),
        content: fields.markdoc({ label: 'Content' }),
      },
    }),
  },
});
