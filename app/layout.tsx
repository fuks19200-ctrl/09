import type { Metadata, Viewport } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';
import './liquid-glass.css';
import './brand-layout.css';
import './home-hero.css';
import './ribbon-background.css';
import './portfolio-editorial.css';
import './portfolio-gallery.css';
import './account.css';
import './mobile-and-collections.css';
import './services.css';
import './portfolio-portrait.css';
import './editorial-refinement.css';
import './school-editorial.css';
import './product-experience.css';
import './project-lab.css';
import './signature-ui.css';
import './campaign-editorial.css';
import './reference-home.css';
import './unified-ui.css';
import SpatialMotion from './components/SpatialMotion';
import EditorialMotion from './components/EditorialMotion';
import SignatureMotion from './components/SignatureMotion';
import FunnelConsent from './components/FunnelConsent';
import { AccountProvider } from './components/Account';
import { CourseCartProvider } from './components/CourseCart';

const montserrat = Montserrat({ subsets: ['latin', 'cyrillic'], variable: '--font-montserrat', display: 'swap' });

export const metadata: Metadata = { title: 'MULTUM AI', description: 'Школа нейросетей' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', colorScheme: 'light' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body className={`${montserrat.variable} ${montserrat.className}`}><CourseCartProvider><AccountProvider><SpatialMotion /><EditorialMotion /><SignatureMotion />{children}<FunnelConsent/></AccountProvider></CourseCartProvider></body></html>;
}
