import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, PDFName, PDFString, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import { SITE_URL } from '@/lib/site'
import { NOTES_DATE, type Notes } from '@/lib/notes/notes'

const WIDTH = 595.28 // A4
const HEIGHT = 841.89
const MARGIN = 46
const BOTTOM = 58
const INK = rgb(0.094, 0.129, 0.176)
const GREY = rgb(0.35, 0.4, 0.47)
const ORANGE = rgb(0.66, 0.26, 0)

type Style = { font: PDFFont; size: number; color: typeof INK }

/** The notes of one roadmap as an A4 PDF: small enough to share, sharp enough to print. */
export async function notesPdf(slug: string, { title, parts }: Notes): Promise<Uint8Array> {
  // Written out in full, so that the build knows exactly which files to ship.
  const [regularFile, boldFile, symbolFile, logoFile] = await Promise.all([
    readFile(join(process.cwd(), 'src/lib/notes/fonts/Inter-Regular.ttf')),
    readFile(join(process.cwd(), 'src/lib/notes/fonts/Inter-Bold.ttf')),
    readFile(join(process.cwd(), 'src/lib/notes/fonts/Symbols.ttf')),
    readFile(join(process.cwd(), 'public/logo-light.png')),
  ])

  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const regular = await pdf.embedFont(regularFile)
  const bold = await pdf.embedFont(boldFile)
  const symbols = await pdf.embedFont(symbolFile)
  const logo = await pdf.embedPng(logoFile)
  const inInter = new Set(regular.getCharacterSet())
  const inSymbols = new Set(symbols.getCharacterSet())

  pdf.setTitle(`${title}: Short Notes`)
  pdf.setAuthor('Delta V')
  pdf.setSubject(`${SITE_URL}/notes/${slug}`)

  /** Inter has no arrows, roots or small numbers, so those letters come from the symbol font. */
  function pieces(text: string, font: PDFFont) {
    const list: { text: string; font: PDFFont }[] = []
    for (const letter of text) {
      const code = letter.codePointAt(0)!
      if (!inInter.has(code) && !inSymbols.has(code)) throw new Error(`The notes fonts have no "${letter}" (${text})`)
      const use = inInter.has(code) ? font : symbols
      if (list.at(-1)?.font === use) list.at(-1)!.text += letter
      else list.push({ text: letter, font: use })
    }
    return list
  }
  const widthOf = (text: string, { font, size }: Style) => pieces(text, font).reduce((sum, p) => sum + p.font.widthOfTextAtSize(p.text, size), 0)

  let page: PDFPage
  let y = 0
  const write = (text: string, x: number, at: number, style: Style) => {
    for (const p of pieces(text, style.font)) {
      page.drawText(p.text, { x, y: at, size: style.size, font: p.font, color: style.color })
      x += p.font.widthOfTextAtSize(p.text, style.size)
    }
  }
  const lines = (text: string, style: Style, width: number) => {
    const result = ['']
    for (const word of text.split(' ')) {
      const longer = result.at(-1) ? `${result.at(-1)} ${word}` : word
      if (widthOf(longer, style) <= width || !result.at(-1)) result[result.length - 1] = longer
      else result.push(word)
    }
    return result
  }
  const link = (x: number, at: number, width: number, height: number, url: string) => {
    const note = pdf.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [x, at, x + width, at + height], Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) } })
    page.node.addAnnot(pdf.context.register(note))
  }
  const newPage = () => { page = pdf.addPage([WIDTH, HEIGHT]); y = HEIGHT - MARGIN }

  const heading: Style = { font: bold, size: 13.5, color: ORANGE }
  const topicName: Style = { font: bold, size: 10.5, color: INK }
  const body: Style = { font: regular, size: 9.6, color: INK }
  const LINE = 13.2
  const INDENT = 11

  newPage()
  page!.drawImage(logo, { x: WIDTH - MARGIN - 50, y: y - 22, width: 50, height: (50 * logo.height) / logo.width })
  write(title, MARGIN, y - 12, { font: bold, size: 19, color: INK })
  write(`Short notes for revision. ${NOTES_DATE}.`, MARGIN, y - 28, { font: regular, size: 10, color: GREY })
  y -= 46

  for (const [i, part] of parts.entries()) {
    part.topics.forEach((topic, n) => {
      const points = topic.points.map((point) => lines(point, body, WIDTH - 2 * MARGIN - INDENT))
      // A topic stays together, and a part title never stands alone at the end of a page.
      const height = (n === 0 ? 30 : 0) + 20 + points.flat().length * LINE + points.length * 1.5
      if (y - height < BOTTOM) newPage()
      if (n === 0) {
        y -= 20
        write(`${i + 1}. ${part.title}`, MARGIN, y, heading)
        y -= 5
        page.drawLine({ start: { x: MARGIN, y }, end: { x: WIDTH - MARGIN, y }, thickness: 0.6, color: rgb(0.8, 0.83, 0.87) })
        y -= 3
      }
      y -= 14
      write(topic.title, MARGIN, y, topicName)
      link(MARGIN, y - 3, widthOf(topic.title, topicName), 13, `${SITE_URL}/topics/${topic.id}`)
      for (const point of points) {
        point.forEach((text, k) => {
          y -= LINE
          if (k === 0) write('•', MARGIN + 1, y, { ...body, color: ORANGE })
          write(text, MARGIN + INDENT, y, body)
        })
        y -= 1.5
      }
      y -= 4
    })
  }

  const pages = pdf.getPages()
  const small: Style = { font: regular, size: 8.5, color: GREY }
  const address = `${SITE_URL.replace('https://', '')}/notes/${slug}`
  pages.forEach((each, i) => {
    page = each
    write(`Free from Delta V. Newest version: ${address}`, MARGIN, 32, small)
    link(MARGIN, 28, 330, 14, `${SITE_URL}/notes/${slug}`)
    const count = `${i + 1} / ${pages.length}`
    write(count, WIDTH - MARGIN - widthOf(count, small), 32, small)
  })
  pdf.catalog.set(PDFName.of('Lang'), PDFString.of('en-IN'))
  return pdf.save()
}
