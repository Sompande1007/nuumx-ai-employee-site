/**
 * Which AI Employee the visitor has hired: Nia (property sales, the default) or Neo (healthcare concierge).
 * Hiring one in Meet your AI Employee switches the page's content, never its design: names, How it works, the orb colour.
 *
 * - Every visit starts with Nia. Within a visit the choice is kept (sessionStorage, so it survives a reload in the same
 *   tab, and is gone when the tab closes).
 * - The choice sits on <html data-employee="nia|neo">, set before first paint by the inline script in Base.astro, so
 *   CSS can show the right variant at once: elements with data-emp="nia" or data-emp="neo" (see global.css).
 * - Text inside [data-emp-text] containers names the hired employee: "Nia" in those texts becomes "Neo" and back.
 *   Calls always go to Nia for now (no live Neo agent yet), so the call buttons and the call companion stay Nia's.
 * - Others listen for the `nx:employee` event (detail: the new employee) to restart what depends on it.
 */
export type Employee = 'nia' | 'neo';
export const EMPLOYEES: Record<Employee, { name: string }> = { nia: { name: 'Nia' }, neo: { name: 'Neo' } };
const KEY = 'nx-employee';

export const currentEmployee = (): Employee => (document.documentElement.dataset.employee === 'neo' ? 'neo' : 'nia');

/** A text with "Nia" replaced by the hired employee's name (for scripts that write text themselves). */
export const named = (t: string) => t.replace(/\bNia\b/g, EMPLOYEES[currentEmployee()].name);

let texts: { node: Text; text: string }[] | null = null;
function swapNames(k: Employee) {
  if (!texts) {
    texts = [];
    document.querySelectorAll('[data-emp-text]').forEach((root) => {
      const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (/\bNia\b/.test(n.nodeValue || '')) texts!.push({ node: n as Text, text: n.nodeValue! });
      }
    });
  }
  const name = EMPLOYEES[k].name;
  for (const t of texts) t.node.nodeValue = t.text.replace(/\bNia\b/g, name);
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
  if (currentEmployee() === 'neo') swapNames('neo');
}
