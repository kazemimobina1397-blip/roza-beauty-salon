const $ = selector => document.querySelector(selector)
const $$ = selector => [...document.querySelectorAll(selector)]
const wrapIndex = (index, length) => (index + length) % length
const imageUrl = name => 'images/' + name + '.webp'
const menu = $('#navigation')
const toggle = $('#menu-toggle')
const viewer = $('#viewer')
const modal = $('#modal-content')
const photos = $('#photos')

function setMenu(open) {
  toggle.setAttribute('aria-expanded', open)
  toggle.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو')
  toggle.innerHTML = icon(open ? 'close' : 'menu')
  menu.classList.toggle('is-open', open)
}

toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')))
document.addEventListener('click', event => {
  // The toggle replaces its icon on click. The original SVG can already be detached.
  if (menu.classList.contains('is-open') && !event.composedPath().includes(toggle)) setMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false)
    toggle.focus()
  }
})
document.addEventListener('focusin', event => {
  if (menu.classList.contains('is-open') && !event.target.closest('.topbar')) setMenu(false)
})

const navLinks = $$('#navigation a')
const sections = navLinks.map(link => $(link.hash)).concat($('#booking'))
function syncNav() {
  const section = sections.findLast(item => item.getBoundingClientRect().top <= innerHeight * 0.35)
  navLinks.forEach(link => {
    if (link.hash === '#' + section?.id) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', syncNav, {passive: true})
window.addEventListener('resize', syncNav)
matchMedia('(max-width: 980px)').addEventListener('change', () => setMenu(false))

function showContact() {
  $$('[data-address]').forEach(node => node.textContent = salon.address)
  $$('[data-phone]').forEach(node => {
    node.querySelector('bdi').textContent = fa(salon.phone)
    if (!salon.demo) node.href = 'tel:' + salon.phone
      .replace(/[۰-۹٠-٩]/g, digit => digit.charCodeAt(0) % 16)
      .replace(/[^\d+]/g, '')
    else if (!node.classList.contains('phone')) node.removeAttribute('href')
  })
  $('#demo-note').hidden = !salon.demo
  const map = $('#directions')
  map.href = salon.mapUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(salon.address)
  if (salon.demo) map.innerHTML = icon('navigation', 16) + 'محدوده نمونه'
  if (salon.instagram) {
    const link = $('#contact-action')
    link.href = 'https://www.instagram.com/' + encodeURIComponent(salon.instagram) + '/'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    link.innerHTML = `<span class="icon-bg">${icon('instagram')}</span><span><b>اینستاگرام</b><bdi dir="ltr"></bdi></span>`
    link.querySelector('bdi').textContent = '@' + salon.instagram
  }
}

// The hero is manually controlled so the main portrait stays still while reading.
const slides = [
  ['roza', 4, 'میکاپ با طیف رنگ‌های ملایم و موهای موج‌دار'],
  ['gel', 1, 'ژلیش صورتی روی ناخن بادامی'],
  ['blowout', 0, 'براشینگ موهای بلند با موج‌های درشت'],
  ['serum', 2, 'آبرسانی صورت با سرم'],
  ['lash', 3, 'فرم‌دهی مژه و ابرو']
]
let slideIndex = 0

function renderHero(delta) {
  slideIndex = wrapIndex(slideIndex + delta, slides.length)
  const [file, g, alt] = slides[slideIndex]
  const [nextFile, nextGroup] = slides[wrapIndex(slideIndex + 1, slides.length)]
  const photo = $('#feature-photo')
  if (delta) {
    photo.src = imageUrl(file)
    photo.alt = alt
    $('#feature-next').src = imageUrl(nextFile)
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      photo.animate([{opacity: 0.5, transform: 'scale(1.035)'}, {opacity: 1, transform: 'scale(1)'}], {duration: 380})
    }
  }
  $('.inset-photo').setAttribute('aria-label', 'نمایش تصویر ' + lines[nextGroup].title)
  const link = $('#feature-link')
  link.dataset.details = g
  link.innerHTML = `<span class="line-icon">${icon(lines[g].icon, 24)}</span>
    <span><b>${lines[g].title}</b><small>مشاهده خدمات ${icon('arrowLeft', 14)}</small></span>`
}

$$('[data-slide]').forEach(btn => btn.addEventListener('click', () => renderHero(+btn.dataset.slide)))

function priceRows(g, details = false) {
  return services[g].map((name, i) => `<button class="price-row" data-book="${g},${i}">
    <span>${name}${details ? `<small>${lines[g].details[i]}</small>` : ''}</span>
    <b>${money(g, i)}</b>${icon('arrowLeft', 15)}
  </button>`).join('')
}

function renderLines() {
  $('#shortcuts').innerHTML = lines.map((line, g) =>
    `<button data-details="${g}">${icon(line.icon, 30)}${line.label}</button>`
  ).join(icon('star', 10))

  $('#service-cards').innerHTML = lines.map((line, g) => `
    <article class="line-card">
      <div class="line-head">
        <span class="line-icon">${icon(line.icon, 28)}</span>
        <span lang="en">${line.en}</span>
      </div>
      <h3><button data-details="${g}">${line.title}</button></h3>
      <p>${line.intro}</p>
      <div class="prices">${priceRows(g)}</div>
      <div class="line-actions">
        <button data-details="${g}">جزئیات خدمات</button>
        <button class="btn" data-book="${g},0">انتخاب و رزرو ${icon('arrowLeft', 16)}</button>
      </div>
    </article>`).join('')

  $('#specialists').innerHTML = team.map((artists, g) => `
    <button data-details="${g}">${icon(lines[g].icon)}<b>${groups[g]}</b>
      <span>${artists.join(' و ')}</span>${icon('chevronLeft', 16)}</button>`).join('')
}

function showDialog(kind, content) {
  viewer.className = kind
  modal.innerHTML = content
  if (!viewer.open) viewer.showModal()
  modal.scrollTop = 0
}

function openDetails(g) {
  const line = lines[g]
  showDialog('details', `
    <div class="eyebrow" lang="en">${line.en}</div>
    <h2 id="modal-heading">${line.title}</h2>
    <div class="service-info">
      <span>${icon('clock', 17)} هر نوبت ۶۰ دقیقه</span>
      <span>${icon('user', 17)} ${team[g].join(' و ')}</span>
    </div>
    <div class="prices">${priceRows(g, true)}</div>
    <div class="modal-actions">
      <button class="btn btn-primary" data-book="${g},0">${icon('calendar', 17)} انتخاب و رزرو</button>
      <button class="btn btn-outline" data-gallery="${g}">نمونه‌کارهای ${groups[g]}</button>
    </div>`)
}

$('#price-list').addEventListener('click', () => {
  showDialog('all-prices', `
    <div class="eyebrow" lang="en">PRICE LIST</div>
    <h2 id="modal-heading">لیست قیمت خدمات</h2>
    <p>برای رزرو، روی خدمت دلخواهتان بزنید. هر نوبت ۶۰ دقیقه است.</p>
    ${lines.map((line, g) => `<h3>${icon(line.icon)}${line.title}</h3>
      <div class="prices">${priceRows(g)}</div>`).join('')}`)
})

$('.dismiss').addEventListener('click', () => viewer.close())
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close()
})

let filter = -1
let filtered = portfolio
let showcase = false
let current = 0

function applyFilter(g) {
  filter = g
  filtered = portfolio.filter(([, , group]) => filter === -1 || group === filter)
  current = 0
  $$('.filters button').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.filter) === filter))
  displayPhotos()
}

$('.filters').innerHTML = ['همه', ...groups].map((name, i) => `
  <button data-filter="${i - 1}">${name}</button>`).join('')

const viewToggle = $('#view-toggle')
viewToggle.addEventListener('click', () => {
  showcase = !showcase
  displayPhotos()
})

function controls(target) {
  return `<button class="circle-btn" data-${target}="-1" aria-label="عکس قبلی">${icon('chevronRight')}</button>
    <button class="circle-btn" data-${target}="1" aria-label="عکس بعدی">${icon('chevronLeft')}</button>`
}

function displayPhotos() {
  viewToggle.setAttribute('aria-pressed', showcase)
  viewToggle.innerHTML = showcase ? icon('grid', 17) + 'نمایش شبکه‌ای' : icon('slides', 18) + 'نمایش اسلایدی'
  const tiles = filtered.map(([file, title, g], j) => `
    <button class="tile" data-zoom="${j}" aria-label="بزرگ‌نمایی ${title}">
      <img src="${imageUrl(file)}" loading="lazy" alt="${title}" width="500" height="500">
      <span><b>${title}</b><small>${groups[g]}</small></span>${icon('zoom', 19)}
    </button>`).join('')
  photos.className = showcase ? 'showcase' : 'gallery-grid'
  photos.innerHTML = !showcase ? tiles : `
    <div class="deck">${tiles}</div>
    <div class="showcase-controls">${controls('rotate')}<output></output></div>`
  if (showcase) rotate(0)
}

function rotate(step) {
  const n = filtered.length
  current = wrapIndex(current + step, n)
  $$('.deck .tile').forEach((tile, i) => {
    const position = wrapIndex(i - current + Math.floor(n / 2), n) - Math.floor(n / 2)
    tile.style.setProperty('--pos', position)
    tile.style.setProperty('--depth', Math.abs(position))
    tile.style.visibility = Math.abs(position) > 2 ? 'hidden' : 'visible'
    tile.tabIndex = position === 0 ? 0 : -1
  })
  $('.showcase-controls output').textContent = fa(current + 1) + ' از ' + fa(n)
}

function zoom(index) {
  current = wrapIndex(index, filtered.length)
  const change = viewer.open
  const [file, title, g, i] = filtered[current]
  if (!change) showDialog('lightbox', `
    <div class="zoom-photo"><img alt="">${controls('step')}</div>
    <div class="zoom-caption">
      <div aria-live="polite"><h2 id="modal-heading"></h2><small></small></div>
      <button class="btn btn-primary">${icon('calendar', 16)} رزرو این خدمت</button>
    </div>`)
  const img = $('.zoom-photo img')
  img.src = imageUrl(file)
  img.alt = title
  $('#modal-heading').textContent = title
  $('.zoom-caption small').textContent = services[g][i] + ' • ' + money(g, i)
  $('.zoom-caption button').dataset.book = [g, i].join(',')
  if (showcase) rotate(0)
}

function goToSection(hash) {
  if (viewer.open) viewer.close()
  if (location.hash !== hash) location.hash = hash
  else $(hash).scrollIntoView()
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('button, a')
  if (!trigger) return
  const {details, book, gallery, filter, zoom: photo, step, rotate: turn} = trigger.dataset
  if (details != null) {
    event.preventDefault()
    openDetails(+details)
  } else if (book != null) {
    startBooking(...book.split(',').map(Number))
    goToSection('#booking')
  } else if (gallery != null) {
    applyFilter(+gallery)
    goToSection('#gallery')
  } else if (filter != null) applyFilter(+filter)
  else if (photo != null) zoom(+photo)
  else if (step != null) zoom(current + Number(step))
  else if (turn != null) rotate(+turn)
})

function onSwipe(node, handler) {
  let start
  node.addEventListener('touchstart', event => {start = event.touches[0]}, {passive:true})
  node.addEventListener('touchend', event => {
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(end.clientY - start.clientY)) handler(Math.sign(dx))
    start = null
  }, {passive:true})
}

function navigatePhotos(delta) {
  if (viewer.open && viewer.matches('.lightbox')) zoom(current + delta)
  else if (!viewer.open && showcase) rotate(delta)
}

onSwipe($('.feature-frame'), renderHero)
onSwipe(photos, navigatePhotos)
onSwipe(viewer, navigatePhotos)
document.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return
  const delta = event.key === 'ArrowLeft' ? 1 : -1
  if (event.target.closest('.feature')) renderHero(delta)
  else if (viewer.open || photos.contains(event.target)) navigatePhotos(delta)
})

showContact()
renderHero(0)
renderLines()
applyFilter(-1)
syncNav()
