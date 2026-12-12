// Le prove che saltano il percorso rimangono confinate allo sviluppo.
export const tuttoAperto = import.meta.env.DEV && typeof window !== 'undefined'
  && new URLSearchParams(window.location.search).has('papa');
