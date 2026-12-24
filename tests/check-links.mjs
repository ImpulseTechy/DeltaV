// Opens every outside learning link used in the roadmaps. Run: npm run check:links
const { LINKS } = await import('@/data/skills/links')
const queue = Object.values(LINKS).map((link) => link.url)
const total = queue.length
const dead = []
const unclear = []

async function check(url) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(20_000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; link-check)' },
    })
    await res.body?.cancel()
    if (res.status === 404 || res.status === 410) dead.push(`${res.status} ${url}`)
    else if (!res.ok) unclear.push(`${res.status} ${url}`)
  } catch (error) {
    unclear.push(`${error.cause?.code ?? error.name} ${url}`)
  }
}

await Promise.all(Array.from({ length: 16 }, async () => {
  for (let url = queue.shift(); url; url = queue.shift()) await check(url)
}))

console.log(`${total} links checked, ${dead.length} dead, ${unclear.length} could not be checked automatically.`)
if (unclear.length) console.log(`\nOpen these in a browser (many sites block automatic checks):\n${unclear.sort().join('\n')}`)
if (dead.length) console.error(`\nDead:\n${dead.sort().join('\n')}`)
process.exitCode = dead.length ? 1 : 0
