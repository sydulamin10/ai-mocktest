import Navbar from '@/components/Common/Navbar';

export default function MarketingLayout({ children }) {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pt-16">{children}</main>
    </div>
  );
}
