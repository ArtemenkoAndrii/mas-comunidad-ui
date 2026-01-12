export const useUi = () => {
  const menuOpen = useState('menuOpen', () => false)
  const toggleMenu = () => (menuOpen.value = !menuOpen.value)
  const closeMenu  = () => (menuOpen.value = false)
  return { menuOpen, toggleMenu, closeMenu }
}
