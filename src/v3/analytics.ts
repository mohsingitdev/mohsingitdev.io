// Page-view and event counts through GoatCounter (cookieless, free for personal sites).
// Off until GOATCOUNTER_CODE is set: sign up at https://www.goatcounter.com and put your site code here.
import { getConsentChoice } from '../utils/visitorTelemetry';

export const GOATCOUNTER_CODE = '';

type GoatCounter = { count: (o: { path: string; title?: string; event?: boolean }) => void };
declare global { interface Window { goatcounter?: GoatCounter & { no_onload?: boolean } } }

let loading: Promise<GoatCounter | null> | null = null;

const load = (): Promise<GoatCounter | null> => {
  if (!GOATCOUNTER_CODE || typeof window === 'undefined' || getConsentChoice() === 'essential') return Promise.resolve(null);
  if (loading) return loading;
  loading = new Promise((resolve) => {
    window.goatcounter = { ...(window.goatcounter || {}), no_onload: true } as Window['goatcounter'];
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
    s.onload = () => resolve(window.goatcounter?.count ? window.goatcounter : null);
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });
  return loading;
};

export const countView = (path: string, title?: string) => {
  load().then((gc) => gc?.count({ path, title }));
};

export const countEvent = (name: string, title?: string) => {
  load().then((gc) => gc?.count({ path: name, title, event: true }));
};
