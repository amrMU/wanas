import { useEffect, type ReactNode } from 'react';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';

interface Props {
    children: ReactNode;
}

export default function AppLayout({ children }: Props) {
  useEffect(() => {
        void import('../../wanas/js/ui.js');
    }, []);

    return (
        <div className="wn-app">

            <Sidebar />

            <main className="wn-workspace">
                {children}
            </main>

            <Footer />

        </div>
   );
}
