import type { Op } from '@/games/bersaglio/logica';

const tratti = {
  menu: 'M3 5.5H21M3 12H17M3 18.5H21',
  annulla: 'M9 5L3 11 9 17M4 11H15C22 11 22 20 15 20H13',
  indizio: 'M9 17C9 14 5 14 5 9A7 7 0 0 1 19 9C19 14 15 14 15 17ZM10 21H14',
  regole: 'M3 12a9 9 0 1 1 18 0 9 9 0 0 1-18 0M9 9a3 2.8 0 1 1 4.5 2.5Q12 12 12 14M12 17h.01',
  bilancia: 'M4 5L20 5 M12 2V21 M6 21H18 M5 5L1 14H9Z M19 5L15 14H23ZM1 14Q5 21 9 14M15 14Q19 21 23 14',
  infinito: 'M12 12C16 5 22 5 22 12S16 19 12 12 2 5 2 12 8 19 12 12Z',
  invito: 'M9 6h-5v15h16V6h-5M12 15V2M8 6l4-4 4 4',
  giro: 'M20 7A9 9 0 1 0 21 14M20 2V8H14',
  '+': 'M4 12H20M12 4V20',
  '−': 'M4 12H20',
  '×': 'M6 6L18 18M6 18L18 6',
  '÷': 'M4 12H20M12 5h.02M12 19h.02',
};

export function Segno({ nome }: { nome: keyof typeof tratti }) {
  const operatore = ['+', '−', '×', '÷'].includes(nome);
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden
      strokeWidth={operatore ? 3.2 : 1.95}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={tratti[nome]} />
    </svg>
  );
}
export const nomi: Record<Op, string> = { '+': 'Più', '−': 'Meno', '×': 'Per', '÷': 'Diviso' };
