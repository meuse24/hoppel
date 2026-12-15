const fs = require('node:fs')

// The browser, bundler and development servers all use the same script order.
const page = fs.readFileSync('index.html', 'utf8')
const tags = [...page.matchAll(/<script src="(src\/[\w-]+\.js)"><\/script>/g)]
const scripts = tags.map(tag => tag[1])
if (!scripts.length || new Set(scripts).size !== scripts.length ||
    scripts.length !== (page.match(/<script\b/gi) || []).length) {
  throw Error('Expected unique classic script tags in index.html pointing to src/*.js')
}
const block = page.slice(tags[0].index, tags.at(-1).index + tags.at(-1)[0].length)
if (block.replace(/\s/g, '') !== tags.map(tag => tag[0]).join('').replace(/\s/g, '')) {
  throw Error('Game scripts must form a single block in index.html')
}
module.exports = { page, scripts, block }
