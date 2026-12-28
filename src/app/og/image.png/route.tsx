import { SiteImage } from '@/components/og';
import { renderOgImage } from '@/components/og/render';

export const dynamic = 'force-static';

export const GET = () => renderOgImage(<SiteImage />);
