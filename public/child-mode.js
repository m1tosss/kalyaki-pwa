// One reversible history entry catches a single accidental Back. Another Back can
// always leave. Browser/OS shortcuts and app switching are never intercepted.
export function childMode({ button, dialog, modal, toast, initial, store, prepare }) {
  let locked = initial
  let fullByUs = false,
    timer,
    pointer,
    start,
    solvedHold = false
  const getFull = () => document.fullscreenElement || document.webkitFullscreenElement
  const doc = document.documentElement
  const request = doc.requestFullscreen || doc.webkitRequestFullscreen
  let install
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    install = event
  })
  function guard() {
    if (!history.state?.drawingGuard) history.pushState({ drawingGuard: true }, '')
  }
  function warn(e) {
    e.preventDefault()
    e.returnValue = true
  }
  function sync() {
    document.body.classList.toggle('locked', locked)
    button.setAttribute('aria-pressed', String(locked))
    button.setAttribute(
      'aria-label',
      locked ? 'Детский режим включён. Удерживайте 2 секунды, чтобы снять защиту' : 'Детский режим',
    )
    if (locked) {
      window.addEventListener('beforeunload', warn)
      guard()
    } else {
      window.removeEventListener('beforeunload', warn)
    }
  }
  function enable() {
    dialog.close()
    locked = true
    prepare()
    sync()
    store(true)
    if (request && !getFull()) {
      try {
        const pending = request.call(doc)
        fullByUs = true
        pending?.catch(() => {
          fullByUs = false
        })
      } catch {
        fullByUs = false
      }
    }
    toast('Защита включена. Для снятия удерживайте замок 2 секунды.', 3900)
  }
  function disable() {
    locked = false
    sync()
    store(false)
    dialog.close()
    if (history.state?.drawingGuard) history.back()
    if (fullByUs && getFull()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen
      exit?.call(document)?.catch(() => {})
    }
    fullByUs = false
    toast('Детский режим выключен')
  }
  function setup() {
    const body = modal(
      'Детский режим',
      `
      <p>Ребёнок сможет рисовать и оживлять картинки. Ластик, очистку, галерею и скачивание мы спрячем. Рисунок сохранится на этом устройстве.</p>
      <p>Чтобы снять защиту, удерживайте замок <strong>2 секунды</strong> и решите пример.</p>
      <p>Системные жесты могут закрыть приложение. Для полной защиты закрепите его на устройстве.</p>
      <button class="primary wide" id="enable">Включить защиту</button>
      <details>
        <summary>Как запретить выход на телефоне?</summary>
        <p><strong>iPhone и iPad</strong><br>В настройках откройте «Универсальный доступ» → «Гид-доступ». Задайте код, откройте «Каляки», трижды нажмите боковую или верхнюю кнопку либо кнопку «Домой» и выберите «Начать». Для выхода повторите нажатия и подтвердите кодом или биометрией.</p>
        <p><strong>Android</strong><br>В настройках найдите «Закрепление приложения» и включите запрос кода при откреплении. Откройте установленные «Каляки», перейдите в список недавних приложений, нажмите на значок над окном и выберите «Закрепить». Способ выхода зависит от системы навигации. Следуйте подсказке телефона.</p>
      </details>
      <details>
        <summary>Как установить «Каляки»?</summary>
        <p>В Safari на iPhone или iPad откройте меню «Поделиться» и выберите «На экран Домой». На Android в меню Chrome нажмите «Установить приложение» или «Добавить на главный экран».</p>
        ${install ? '<button class="secondary wide" id="install">Установить</button>' : ''}
      </details>`,
    )
    body.querySelector('#enable').onclick = enable
    if (install)
      body.querySelector('#install').onclick = async (e) => {
        e.currentTarget.hidden = true
        const prompt = install
        install = null
        await prompt.prompt()
      }
  }
  function challenge() {
    const left = 12 + Math.floor(Math.random() * 17)
    const right = 4 + Math.floor(Math.random() * 6)
    const body = modal(
      'Для взрослых',
      `
      <p>Решите пример, чтобы снять защиту.</p>
      <form autocomplete="off">
        <label for="answer">${left} + ${right} = ?</label>
        <input id="answer" name="answer" inputmode="numeric" pattern="[0-9]*" maxlength="2" required>
        <p role="alert" class="error"></p>
        <button class="primary wide" type="submit">Выключить защиту</button>
      </form>`,
    )
    const input = body.querySelector('input')
    input.focus({ preventScroll: true })
    body.querySelector('form').onsubmit = (e) => {
      e.preventDefault()
      if (Number(input.value) === left + right) disable()
      else {
        input.value = ''
        body.querySelector('.error').textContent = 'Попробуйте ещё раз'
        input.focus()
      }
    }
  }
  function cancel() {
    cancelAnimationFrame(timer)
    button.classList.remove('holding')
    pointer = undefined
  }
  function hold(id) {
    if (pointer !== undefined) return
    pointer = id
    solvedHold = false
    start = performance.now()
    button.classList.add('holding')
    function progress() {
      const ms = performance.now() - start
      button.style.setProperty('--held', Math.min(1, ms / 2000) * 360 + 'deg')
      if (ms < 2000) timer = requestAnimationFrame(progress)
      else {
        solvedHold = true
        cancel()
        if (locked && !document.hidden) challenge()
      }
    }
    progress()
  }
  button.onpointerdown = (e) => {
    if (!locked || e.button !== 0 || !e.isPrimary) return
    button.setPointerCapture(e.pointerId)
    hold(e.pointerId)
  }
  button.onpointermove = (e) => {
    if (pointer !== e.pointerId) return
    const rect = button.getBoundingClientRect()
    if (
      e.clientX < rect.left - 8 ||
      e.clientX > rect.right + 8 ||
      e.clientY < rect.top - 8 ||
      e.clientY > rect.bottom + 8
    )
      cancel()
  }
  button.onpointerup =
    button.onpointercancel =
    button.onlostpointercapture =
      (e) => {
        if (pointer === e.pointerId) cancel()
      }
  button.onkeydown = (e) => {
    if (locked && [' ', 'Enter'].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat) hold('keyboard')
    }
  }
  button.onkeyup = button.onblur = () => {
    if (pointer === 'keyboard') cancel()
  }
  button.onclick = () => {
    if (!locked) setup()
    else if (!solvedHold) toast('Удерживайте замок 2 секунды')
    solvedHold = false
  }
  window.addEventListener('blur', cancel)
  document.addEventListener('visibilitychange', () => {
    cancel()
    if (locked && document.hidden && dialog.open) dialog.close()
  })
  window.addEventListener('popstate', () => {
    if (!locked || history.state?.drawingGuard) return
    cancel()
    if (dialog.open) dialog.close()
    const body = modal(
      'Защита включена',
      `
      <p>Рисунок сохранён. Чтобы снять защиту, вернитесь к рисунку и удерживайте замок 2 секунды.</p>
      <button class="primary wide">К рисунку</button>`,
    )
    body.querySelector('button').onclick = () => {
      guard()
      dialog.close()
    }
  })
  sync()
  return () => locked
}
