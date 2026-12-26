const fa = value => String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[digit])
const money = (g, i) => (prices[g][i] * 1000).toLocaleString('fa-IR') + ' تومان'

const paths = {
  calendar: 'M6 4.5h12a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3ZM8 2v5m8-5v5M3 10h18M8 14h.35M12 14h.35M16 14h.35M8 18h.35M12 18h.35',
  pin: 'M20 10c0 5-6.2 10.7-8 12-1.8-1.3-8-7-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  phone: 'M6.3 2.8c1-.3 1.6.1 2 .9l1.5 3.8c.3.8.2 1.3-.4 1.9l-1.6 1.5a15 15 0 0 0 5.4 5.4l1.6-1.6c.5-.6 1.2-.8 1.8-.5l3.8 1.6c.8.3 1.2 1 .9 2l-.6 2c-.3 1-1 1.7-2.1 1.7-8.5-.7-15.5-7.9-16-16.2C2.5 4.2 3 3.6 4 3.3Z',
  clock: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0ZM12 6.5V12l3.8 2.3',
  navigation: 'M21 3 3 10.5l8.4 2.2L14 21Z',
  user: 'M16.2 7.5a4.2 4.2 0 1 1-8.4 0 4.2 4.2 0 0 1 8.4 0ZM4 21a8 6.4 0 1 1 16 0',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm1-5h.2',
  menu: 'M3 6h18M6 12h15M3 18h18',
  list: 'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h5',
  arrowLeft: 'M20 12H4m7-7-7 7 7 7',
  arrowRight: 'M4 12h16m-7-7 7 7-7 7',
  arrowUp: 'M12 20V4m-7 7 7-7 7 7',
  chevronRight: 'm9 6 6 6-6 6',
  chevronLeft: 'm15 6-6 6 6 6',
  close: 'M5 5l14 14m0-14L5 19',
  check: 'm4 12 5 5L20 6',
  star: 'M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z',
  sparkles: 'M9.6 4.5C10.8 10.6 12 12 18 13c-6 1.3-7.1 2.4-8.4 8.5C8.5 15.4 7 14.3 1.5 13c5.6-1 7-2.3 8.1-8.5ZM18 1.5v7m-3.5-3.6h7M19.5 17v4M17.5 19h4',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  slides: 'M6 4h12v16H6zM2 7v10M22 7v10',
  zoom: 'M4 9V4h5M4 15v5h5m6 0h5v-5m0-6V4h-5',
  hair: 'M9 6a3.3 3.3 0 1 1-6.6 0A3.3 3.3 0 1 1 9 6Zm0 12a3.3 3.3 0 1 1-6.6 0A3.3 3.3 0 1 1 9 18ZM8 8.5 21.3 20.7M8 15.5 21.3 3.3',
  nails: 'M5 22V9a5.5 5.5 0 0 1 11 0v13M7.5 13V9a3 3 0 1 1 6 0v4c-2-1-4-1-6 0ZM19.5 1.5v5m-2.5-2.5h5M20 10v2m-1-1h2',
  skin: 'M12 17C4 11 12 2 12 2s8 9 0 15ZM8 12 2 9c0 8 4 12.5 10 12.5S22 17 22 9l-6 3M5 14l7 7 7-7',
  lashes: 'M2 11Q12 21 22 11M5 13.5l-3 3M9 15.7 7 19.5M12 16v4.5m3-4.8 2 3.8M19 13.5l3 3M2 7.5Q11 2 16.8 4L22 7',
  makeup: 'M7 22h10v-9H7zM8.5 13V8h7v5M9 8V5l6-3v6M7 16h10M20 5v4m-2-2h4M4 10v3m-1.5-1.5h3'
}

function icon(name, size = 20) {
  const stroke = name === 'star' ? 'fill="currentColor"' :
    'fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"'
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" ${stroke} aria-hidden="true"><path d="${paths[name]}"/></svg>`
}

document.querySelectorAll('[data-icon]').forEach(node => {
  node.innerHTML = icon(node.dataset.icon)
})
