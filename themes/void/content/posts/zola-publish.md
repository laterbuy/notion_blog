+++
title = "From a folder to a site"
date = 2026-10-17
description = "The four commands of Zola, what a build writes, and what a host needs."

[taxonomies]
tags = ["zola"]
series = ["using Zola"]

[extra]
series_order = 6
+++

Zola is one program with four commands.

| command | what it does |
| --- | --- |
| `zola init` | asks a few questions and creates the folders of a new site |
| `zola serve` | builds the site, serves it on this machine and rebuilds when a file changes |
| `zola build` | writes the site in `public` |
| `zola check` | builds without writing, and fetches the links that leave the site |

## While writing

```sh
zola serve
zola serve --drafts --open
```

The site is at `http://127.0.0.1:1111`. Every address in it points to this machine, whatever
`base_url` says, and the page reloads when a file is saved. A mistake in a template or a broken
link shows in the terminal, and the last good page stays up.

## The build

```sh
zola build
```

`public` then holds everything the site is. For the site you are reading:

```
public/
├── index.html              the homepage
├── posts/…                 a folder for each note, with its files
├── tags/… series/…         the taxonomies
├── ko/…                    the same, in Korean
├── 404.html
├── atom.xml                the feed
├── sitemap.xml
├── robots.txt
├── search_index.en.json    the index of the search page
├── processed_images/…      the pictures that were resized
└── void.css                the files of `static`, as they are
```

Some of these are written only when asked for, and some unless told not to.

| file | setting |
| --- | --- |
| `atom.xml` | `generate_feeds = true`. `feed_limit` keeps the feed to the latest notes |
| `search_index.en.json` | `build_search_index = true` |
| `sitemap.xml` | written unless `generate_sitemap = false` |
| `robots.txt` | written unless `generate_robots_txt = false` |

Every address in the build starts with `base_url`. To build the same site for another address,
a preview for instance, give it on the command line.

```sh
zola build --base-url https://preview.example.org
zola build --output-dir /var/www/site --force
zola build --minify
```

## A host

`public` is plain files. Any host of static files will do, and nothing has to run on it. What
remains is to copy the folder there.

The site you are reading is built on a laptop and pushed to a branch that GitHub Pages serves.
[The script](https://github.com/1eedaegon/zola-theme-void/blob/main/scripts/deploy-demo.sh)
is thirty lines: build, commit `public`, push.

Building on the host works as well. It needs Zola there, at a version you choose, and it means
the site you checked on your machine is not exactly the one that gets published.

This was the last note on Zola. For the theme itself, start at
[Install void](@/posts/install.md).
