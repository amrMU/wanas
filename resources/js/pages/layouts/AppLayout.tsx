import { useEffect, type ReactNode } from 'react';
import { PrayerSettingsProvider } from '@/contexts/PrayerSettingsContext';
import { AdhanProvider } from '@/contexts/AdhanContext';
import { RadioProvider } from '@/contexts/RadioContext';
import { RadioGuideProvider } from '@/contexts/RadioGuideContext';
import { ReadingProvider } from '@/contexts/ReadingContext';
import { QuranProvider } from '@/contexts/QuranContext';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import PrayerEventNotice from '../components/PrayerEventNotice';
import FirstRunSetup from '../components/FirstRunSetup';

interface Props {
    children: ReactNode;
}

export default function AppLayout({ children }: Props) {
    useEffect(() => {
        void import('../../wanas/js/ui.js');
    }, []);

    return (
        <PrayerSettingsProvider>
            <AdhanProvider>
                <RadioProvider>
                    <RadioGuideProvider>
                        <ReadingProvider>
                            <QuranProvider>
                                <div className="wn-app">
                                    <Sidebar />

                                    <main className="wn-workspace">
                                        {children}
                                    </main>

                                    <Footer />
                                    <PrayerEventNotice />
                                </div>
                                <FirstRunSetup />
                            </QuranProvider>
                        </ReadingProvider>
                    </RadioGuideProvider>
                </RadioProvider>
            </AdhanProvider>
        </PrayerSettingsProvider>
    );
}
