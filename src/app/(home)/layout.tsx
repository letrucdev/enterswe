import { HomeNav } from '@/components/shell/top-nav';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <HomeNav />
      {children}
    </>
  );
}
