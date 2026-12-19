'use strict';

module.exports = {
  // 归档页每页文章数（Zola section 的 paginate_by）
  BLOG_INDEX: { title: '归档', paginate_by: 10 },

  // 自定义可读 URL：标题 -> slug。优先级高于 Notion/CSV 里的 slug。
  SLUGS: {
    // '文章标题': 'my-post',
  },
};
