import { ref, onMounted, onUnmounted } from 'vue'

export function useScrollAnimation() {
  const observer = ref(null)

  function init() {
    observer.value = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
    )

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      observer.value.observe(el)
    })
  }

  onMounted(() => {
    setTimeout(init, 100)
  })

  onUnmounted(() => {
    if (observer.value) observer.value.disconnect()
  })

  return { init }
}
