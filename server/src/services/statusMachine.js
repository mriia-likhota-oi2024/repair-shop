/**
 * Скінченний автомат статусів заявки.
 * Для кожного поточного статусу задано дозволені переходи та ролі, які їх ініціюють.
 * 'system' — внутрішні переходи, що відбуваються через пропозиції змін.
 *
 *   new → assessment → approval ⇄ assessment
 *                 ↘        ↓
 *                  in_progress → ready → issued
 *   (cancelled — з new / assessment / approval; майстер ще й з in_progress)
 */
export const STATUSES = ['new', 'assessment', 'approval', 'in_progress', 'ready', 'issued', 'cancelled'];

export const STATUS_LABELS = {
  new: 'Нова',
  assessment: 'Оцінка',
  approval: 'Погодження',
  in_progress: 'В роботі',
  ready: 'Готово',
  issued: 'Видано',
  cancelled: 'Скасовано',
};

const TRANSITIONS = {
  new:         { assessment: ['master'], cancelled: ['master', 'client'] },
  assessment:  { approval: ['system'], in_progress: ['master'], cancelled: ['master', 'client'] },
  approval:    { in_progress: ['system'], assessment: ['system'], cancelled: ['master', 'client'] },
  in_progress: { ready: ['master'], cancelled: ['master'] },
  ready:       { issued: ['master'] },
  issued:      {},
  cancelled:   {},
};

export function canTransition(from, to, actor) {
  return Boolean(TRANSITIONS[from]?.[to]?.includes(actor));
}

export function allowedTransitions(from, actor) {
  return Object.entries(TRANSITIONS[from] ?? {})
    .filter(([, roles]) => roles.includes(actor))
    .map(([to]) => to);
}

export function assertTransition(from, to, actor) {
  if (!canTransition(from, to, actor)) {
    const err = new Error(`Перехід «${from}» → «${to}» недопустимий для ролі «${actor}»`);
    err.code = 'INVALID_TRANSITION';
    throw err;
  }
}
