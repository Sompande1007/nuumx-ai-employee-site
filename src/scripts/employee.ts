/**
 * Which AI Employee the visitor has hired. Nel (property sales) is the default; the others are Neo (healthcare
 * concierge), Noa (school admissions), Nav (mortgages) and Nya (life cover). Hiring one in Meet your AI Employee switches
 * the page's content, never its design: names, How it works, sign-off lines and the orb colour.
 *
 * Adding an employee: add it to EMPLOYEES here, its orb palette (nia-orb.ts), its card (data/nia.ts), its How it works
 * story (data/how-it-works.ts) and its sign-off lines (data/what-it-replaces.ts, data/how-it-helps.ts). Nothing else.
 *
 * - Every visit starts with Nel. Within a visit the choice is kept (sessionStorage, so it survives a reload in the same
 *   tab, and is gone when the tab closes).
 * - The choice sits on <html data-employee="...">, set before first paint by the inline script in Base.astro, so CSS
 *   can show the right variant at once: elements with data-emp="<employee>" (see global.css).
 * - Text inside [data-emp-text] containers names the hired employee: "Nel" in those texts becomes their name and back.
 *   Nia is a different agent: the calling agent. Calls always go to her, so "Get a call from Nia", the lead form and
 *   the companion keep her name whichever employee is hired. (The code key 'nia' is the property employee, Nel.)
 * - Others listen for the `nx:employee` event (detail: the new employee) to restart what depends on it.
 */
// The ring's order. Nel and Neo have the male voices, so they never sit side by side (the ring wraps from Nya to Nel).
export const EMPLOYEE_ORDER = ['nia', 'noa', 'neo', 'nav', 'nya'] as const;
export type Employee = (typeof EMPLOYEE_ORDER)[number];
export const EMPLOYEES: Record<Employee, { name: string }> = {
  nia: { name: 'Nel' }, neo: { name: 'Neo' }, noa: { name: 'Noa' }, nav: { name: 'Nav' }, nya: { name: 'Nya' }
};
const isEmployee = (v: unknown): v is Employee => EMPLOYEE_ORDER.includes(v as Employee);
const KEY = 'nx-employee';

export const currentEmployee = (): Employee => { const v = document.documentElement.dataset.employee; return isEmployee(v) ? v : 'nia'; };

/** A text with "Nel" replaced by the hired employee's name (for scripts that write text themselves). */
export const named = (t: string) => t.replace(/\bNel\b/g, EMPLOYEES[currentEmployee()].name);

let texts: { node: Text; text: string }[] | null = null;
function swapNames(k: Employee) {
  if (!texts) {
    texts = [];
    document.querySelectorAll('[data-emp-text]').forEach((root) => {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (/\bNel\b/.test(n.nodeValue || '')) texts!.push({ node: n as Text, text: n.nodeValue! });
      }
    });
  }
  const name = EMPLOYEES[k].name;
  for (const t of texts) t.node.nodeValue = t.text.replace(/\bNel\b/g, name);
}

export function setEmployee(k: Employee) {
  const prev = currentEmployee();
  document.documentElement.dataset.employee = k;
  try { sessionStorage.setItem(KEY, k); } catch { /* private mode: the choice lasts until reload */ }
  swapNames(k);
  if (k !== prev) dispatchEvent(new CustomEvent<Employee>('nx:employee', { detail: k }));
}

/** On load: apply the visit's choice to the named texts (the attribute itself is already set by Base.astro). */
export function startEmployee() {
  if (currentEmployee() !== 'nia') swapNames(currentEmployee());
}
