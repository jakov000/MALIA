import SectionHeader from "@/components/ui/SectionHeader";
import PageFooter from "@/components/PageFooter";

import { getTranslations, setRequestLocale } from 'next-intl/server';
import { pageMetadata } from '@/lib/page-metadata';
import { WEBSITE_CREATOR } from '@/lib/website-credits';

export const generateMetadata = pageMetadata('imprint', '/impressum');

export default async function Impressum({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations('Imprint');
    const richOptions = {
        br: () => <br />,
        link: (chunks: React.ReactNode) => <a href="http://ec.europa.eu/odr" className="underline">{chunks}</a>
    };

    return (
        <div className="bg-white min-h-screen pt-32 pb-24">
            <div className="max-w-4xl mx-auto px-6">
                <SectionHeader as="h1" title={t('title')} />
                <div className="prose prose-stone max-w-none font-light text-gray-600 space-y-6">
                    <div>
                        <h2 className="text-xl font-serif text-stone-800 mb-2">{t('company_title')}</h2>
                        <p>{t.rich('company_owner', richOptions)}</p>
                    </div>

                    <div>
                        <h2 className="font-bold text-sm uppercase tracking-widest text-stone-500 mb-2">{t('contact_title')}</h2>
                        <p>{t.rich('contact_info', richOptions)}</p>
                    </div>

                    <div>
                        <h2 className="font-bold text-sm uppercase tracking-widest text-stone-500 mb-2">{t('info_title')}</h2>
                        <p>{t.rich('info_details', richOptions)}</p>
                    </div>

                    <div>
                        <h2 className="font-bold text-sm uppercase tracking-widest text-stone-500 mb-2">{t('website_title')}</h2>
                        <p>
                            {t.rich('website_credit', {
                                solvetrail: (chunks) => (
                                    <a href={WEBSITE_CREATOR.url} target="_blank" rel="noopener" className="underline">{chunks}</a>
                                ),
                                referenz: (chunks) => (
                                    <a href={WEBSITE_CREATOR.referenceUrl} target="_blank" rel="noopener" className="underline">{chunks}</a>
                                ),
                            })}
                        </p>
                    </div>

                    <div className="pt-8 border-t border-stone-100">
                        <p className="text-sm">{t.rich('dispute', richOptions)}</p>
                    </div>
                </div>
            </div>
            <PageFooter />
        </div>
    );
}
