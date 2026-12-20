/** Links written for the landing page ("#how"), made to work from any page: elsewhere they become "/#how". */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const path = (p: string) => `${BASE}${p}`;
export const fromPage = (pathname: string) => {
  const home = pathname.replace(/\/$/, '') === BASE;
  return (href: string) => (href.startsWith('#') && !home ? path(`/${href}`) : href);
};
