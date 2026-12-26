;(() => {
  const panel = document.getElementById('booking-panel')
  // `salon.demo` keeps a static showcase safe on hosts such as Netlify.
  // Set it to false only after the backend and persistent database are deployed.
  const preview = location.protocol === 'file:' || salon.demo === true
  const steps = ['خدمت و متخصص', 'روز و ساعت', 'مشخصات شما']
  const weekday = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', timeZone: 'Asia/Tehran' })
  const monthDay = new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'Asia/Tehran' })
  let booking

  window.startBooking = (g = 0, i = 0) => {
    if (booking?.pending) return
    g = Number(g)
    i = Number(i)
    if (!services[g]) g = 0
    if (!services[g][i]) i = 0
    booking = {
      g, i, a: 0, d: '', h: '', name: '', phone: '',
      step: 0, pending: false, taken: new Set()
    }
    render()
  }

  const slot = (d, h) => [d, booking.g, booking.a, h].join('/')
  const available = (d, h) => d && h && future(d, h) && !booking.taken.has(slot(d, h))
  const freeDay = d => hours.some(h => available(d, h))
  const time = h => `<bdi dir="ltr">${fa(h)}:۰۰</bdi>`
  const price = () => money(booking.g, booking.i)

  function choice(key, value, content, disabled = false) {
    return `<label class="bk-option">
      <input type="radio" name="${key}" value="${value}"
        ${booking[key] === value ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      <span>${content}</span>
    </label>`
  }

  function progress() {
    return `<ol class="bk-progress" aria-label="مراحل رزرو">${steps.map((text, index) => {
      const current = index === booking.step
      return `<li ${current ? 'aria-current="step"' : ''}>
        <span>${index < booking.step ? icon('check', 17) : fa(index + 1)}</span>${text}
      </li>`
    }).join('')}</ol>`
  }

  function serviceChoices() {
    const { g } = booking
    return `<fieldset>
      <legend>انتخاب لاین</legend>
      <div class="bk-grid bk-lines">${groups.map((label, j) => choice('g', j, label)).join('')}</div>
    </fieldset>
    <div class="bk-columns">
      <fieldset>
        <legend>انتخاب خدمت</legend>
        <div class="bk-grid bk-list">${services[g].map((label, j) =>
          choice('i', j, `${label}<small>${money(g, j)}</small>`)
        ).join('')}</div>
      </fieldset>
      <fieldset>
        <legend>انتخاب متخصص</legend>
        <div class="bk-grid bk-list bk-team">${team[g].map((label, j) => choice('a', j, label)).join('')}</div>
      </fieldset>
    </div>`
  }

  function summary(withTime) {
    const { g, i, a, d, h } = booking
    return `<div class="bk-summary">
      <span>${icon('user', 17)} ${services[g][i]} با ${team[g][a]}</span>
      ${withTime ? `<span>${icon('calendar', 17)} ${date(d)}، ساعت ${time(h)}</span>`
        : `<span>${icon('clock', 17)} ۶۰ دقیقه</span>`}
    </div>`
  }

  function hourChoices() {
    return hours.map(h => choice('h', h, time(h), !available(booking.d, h))).join('')
  }

  function schedule() {
    const dates = days()
    if (!dates.includes(booking.d) || !freeDay(booking.d)) {
      booking.d = dates.find(freeDay) || ''
      booking.h = ''
    }
    if (!available(booking.d, booking.h)) booking.h = ''
    return `${summary(false)}
      <fieldset>
        <legend>روز مراجعه <small>تا دو هفتهٔ آینده، به‌جز جمعه‌ها</small></legend>
        <div class="bk-grid bk-days">${dates.map(d => {
          const day = new Date(d)
          return choice('d', d, `<small>${weekday.format(day)}</small>${monthDay.format(day)}`, !freeDay(d))
        }).join('')}</div>
      </fieldset>
      ${booking.d ? `<fieldset>
        <legend>ساعت مراجعه <small>به وقت تهران</small></legend>
        <div class="bk-grid bk-times">${hourChoices()}</div>
      </fieldset>` : '<p role="status">زمان خالی برای این متخصص پیدا نشد. لطفاً برگردید و متخصص دیگری انتخاب کنید.</p>'}`
  }

  function contact() {
    return `${summary(true)}
      <div class="bk-columns bk-fields">
        <label>نام و نام خانوادگی
          <input id="bk-name" autocomplete="name" maxlength="60" required>
        </label>
        <label>شماره موبایل
          <input id="bk-phone" type="tel" dir="ltr" autocomplete="tel" inputmode="tel"
            placeholder="09xxxxxxxxx" maxlength="20" required>
        </label>
      </div>
      <p class="bk-note">${preview ? 'در حالت آزمایشی فقط زمان نوبت در همین مرورگر ذخیره می‌شود.'
        : 'اطلاعات شما برای هماهنگی نوبت استفاده می‌شود.'}</p>`
  }

  function render() {
    const { step, name, phone } = booking
    const next = ['انتخاب زمان', 'ادامه', preview ? 'ثبت آزمایشی' : 'ثبت نهایی نوبت'][step]
    panel.innerHTML = `<form novalidate>
      ${progress()}
      <fieldset class="bk-stage">
        ${[serviceChoices, schedule, contact][step]()}
        <p id="bk-error" role="alert"></p>
        <div class="bk-actions">
          ${step ? `<button type="button" class="bk-back">${icon('arrowRight', 16)}بازگشت</button>` : ''}
          <div class="bk-total"><small>مبلغ خدمت</small><strong>${price()}</strong></div>
          <button type="submit" class="btn btn-primary" ${step === 1 && !booking.h ? 'disabled' : ''}>
            ${next}${icon(step === 2 ? 'check' : 'arrowLeft', 18)}
          </button>
        </div>
      </fieldset>
    </form>`
    if (step === 2) {
      panel.querySelector('#bk-name').value = name
      panel.querySelector('#bk-phone').value = phone
    }
  }

  function showStep(step, error = '') {
    booking.step = step
    render()
    panel.querySelector('#bk-error').textContent = error
    focusPanel()
  }

  function focusPanel() {
    panel.tabIndex = -1
    panel.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'start' })
  }

  function receipt({ code, sent }) {
    panel.innerHTML = `<div class="bk-receipt" role="status">
      <span class="bk-success">${icon('check', 30)}</span>
      <h3>${preview ? 'نوبت آزمایشی ذخیره شد' : 'نوبت شما ثبت شد'}</h3>
      ${summary(true)}
      <p>مبلغ خدمت <strong>${price()}</strong></p>
      <p>کد پیگیری <bdi id="bk-code" dir="ltr"></bdi></p>
      <p class="bk-note">${preview ? 'این نوبت آزمایشی است و به سالن ارسال نشده است.'
        : sent ? 'اعلان رزرو در بله برای سالن ارسال شد.' : 'نوبت ذخیره شد اما اعلان بله ارسال نشد.'}</p>
      <button type="button" class="btn btn-outline bk-restart">${icon('calendar', 18)}رزرو جدید</button>
    </div>`
    panel.querySelector('#bk-code').textContent = code
    booking.name = booking.phone = ''
    focusPanel()
  }

  async function loadTaken() {
    if (preview) return new Set(JSON.parse(localStorage.getItem('roza') || '[]'))
    const response = await fetch('/book')
    if (!response.ok) throw new Error()
    return new Set(await response.json())
  }

  async function reserve() {
    const { name, phone, g, i, a, d, h } = booking
    if (!days().includes(d) || !future(d, h)) return null
    if (preview) {
      booking.taken = await loadTaken()
      if (!available(d, h)) return null
      booking.taken.add(slot(d, h))
      localStorage.setItem('roza', JSON.stringify([...booking.taken]))
      return { code: Date.now().toString().slice(-6) }
    }
    const response = await fetch('/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone, g, i, a, d, h })
    })
    if (response.status === 409) return null
    if (!response.ok) throw new Error()
    return response.json()
  }

  function readContact() {
    booking.name = panel.querySelector('#bk-name').value.trim()
    booking.phone = panel.querySelector('#bk-phone').value
      .replace(/[۰-۹٠-٩]/g, digit => digit.charCodeAt(0) % 16)
      .replace(/[\s()-]/g, '').replace(/^(?:\+98|0098)/, '0')
  }

  function invalid(field, message) {
    panel.querySelector('#bk-error').textContent = message
    const input = panel.querySelector(field)
    input.setAttribute('aria-invalid', 'true')
    input.setAttribute('aria-describedby', 'bk-error')
    input.focus()
  }

  panel.addEventListener('change', ({ target }) => {
    if (target.type !== 'radio') return
    const { name, value } = target
    if (name === 'g') {
      booking.g = Number(value)
      booking.i = booking.a = 0
      booking.h = ''
      render()
      panel.querySelector('[name="g"]:checked').focus({ preventScroll: true })
    } else if (name === 'a' || name === 'i') {
      booking[name] = Number(value)
      booking.h = ''
      panel.querySelector('.bk-total strong').textContent = price()
    } else if (name === 'd' || name === 'h') {
      booking[name] = value
      if (name === 'd') {
        booking.h = ''
        panel.querySelector('.bk-times').innerHTML = hourChoices()
      }
      panel.querySelector('[type="submit"]').disabled = !booking.h
      panel.querySelector('#bk-error').textContent = ''
    }
  })

  panel.addEventListener('click', ({ target }) => {
    if (booking.pending) return
    if (target.closest('.bk-back')) {
      if (booking.step === 2) readContact()
      showStep(booking.step - 1)
    } else if (target.closest('.bk-restart')) {
      window.startBooking()
      focusPanel()
    }
  })

  panel.addEventListener('submit', async event => {
    event.preventDefault()
    if (booking.pending) return
    if (booking.step === 1) {
      if (available(booking.d, booking.h)) showStep(2)
      else showStep(1, 'لطفاً یک ساعت آزاد انتخاب کنید.')
      return
    }
    if (booking.step === 2) {
      readContact()
      panel.querySelectorAll('[aria-invalid]').forEach(input => {
        input.removeAttribute('aria-invalid')
        input.removeAttribute('aria-describedby')
      })
      if (booking.name.length < 2) return invalid('#bk-name', 'نام و نام خانوادگی خود را وارد کنید.')
      if (!/^09\d{9}$/.test(booking.phone)) return invalid('#bk-phone', 'شماره موبایل باید ۱۱ رقم باشد و با ۰۹ شروع شود.')
    }

    booking.pending = true
    const fieldset = panel.querySelector('.bk-stage')
    const button = panel.querySelector('[type="submit"]')
    const label = button.innerHTML
    panel.querySelector('#bk-error').textContent = ''
    fieldset.disabled = true
    button.textContent = booking.step ? 'در حال ثبت…' : 'در حال بررسی…'
    try {
      if (booking.step === 0) {
        booking.taken = await loadTaken()
        showStep(1)
      } else {
        const result = await reserve()
        if (result) receipt(result)
        else {
          booking.taken.add(slot(booking.d, booking.h))
          booking.h = ''
          showStep(1, 'این زمان دیگر آزاد نیست. ساعت دیگری انتخاب کنید.')
        }
      }
    } catch {
      fieldset.disabled = false
      button.innerHTML = label
      panel.querySelector('#bk-error').textContent = preview
        ? 'به حافظهٔ مرورگر دسترسی نداریم. تنظیمات ذخیره‌سازی را بررسی کنید.'
        : booking.step === 0 ? 'دریافت زمان‌های آزاد ممکن نشد. دوباره تلاش کنید.'
          : 'تأیید نوبت دریافت نشد. پیش از تلاش دوباره وضعیت نوبت را از سالن بپرسید.'
    } finally {
      booking.pending = false
    }
  })

  window.startBooking()
})()
