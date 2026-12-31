export const colors = ['#ff4960', '#ff902a', '#ffce21', '#37cc72', '#249cff', '#9357f8', '#fc66b5', '#35456b']
const names = ['Красный', 'Оранжевый', 'Жёлтый', 'Зелёный', 'Синий', 'Фиолетовый', 'Розовый', 'Тёмный']
export function pencils() {
  return colors
    .map(
      (color, i) => `<button class="pencil" data-color="${i}" aria-label="${names[i]}" aria-pressed="false">
    <svg viewBox="0 0 50 112" preserveAspectRatio="none" style="color:${color};stroke:none">
      <defs>
        <linearGradient id="wood${i}">
          <stop stop-color="#f8b86e"/><stop offset=".27" stop-color="#ffdc9e"/><stop offset=".55" stop-color="#ffebbc"/><stop offset=".86" stop-color="#ffc981"/><stop offset="1" stop-color="#edaa64"/>
        </linearGradient>
        <linearGradient id="sheen${i}">
          <stop stop-color="#251134" stop-opacity=".14"/>
          <stop offset=".12" stop-color="white" stop-opacity=".05"/>
          <stop offset=".26" stop-color="white" stop-opacity=".22"/>
          <stop offset=".67" stop-color="white" stop-opacity="0"/>
          <stop offset="1" stop-color="#2e1549" stop-opacity=".14"/>
        </linearGradient>
      </defs>
      <path d="M2 50L21 5Q25-2 29 5L48 50V70H2Z" fill="url(#wood${i})"/>
      <path d="M17 15L21 5Q25-2 29 5L33 15Q25 20 17 15Z" fill="currentColor"/>
      <path d="M2 50Q7 39 15 46Q25 35 35 46Q43 39 48 50V140H2Z" fill="currentColor"/>
      <path d="M2 50Q7 39 15 46Q25 35 35 46Q43 39 48 50V140H2Z" fill="url(#sheen${i})"/>
      <path d="M35 46Q43 39 48 50V140H35Z" fill="#341148" opacity=".11"/>
      <path d="M9 49V82" stroke="#fff" stroke-width="4" opacity=".28"/>
      <path class="tick" d="M16 65l6 6 12-14" stroke="white" stroke-width="5.6" style="filter:drop-shadow(0px 2px 1px #37397c44)"/>
    </svg>
  </button>`,
    )
    .join('')
}
