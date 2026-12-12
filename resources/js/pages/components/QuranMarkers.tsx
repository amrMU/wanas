import type { QuranVerse } from '@/types/quran';

export function QuranDivisionMarker({ verse }: { verse: QuranVerse }) {
    if (!verse.startsHizbQuarter && !verse.startsJuz) return null;
    const hizb = Math.ceil(verse.hizbQuarter / 4).toLocaleString('ar-EG');
    const quarter = (verse.hizbQuarter - 1) % 4;
    const label = ['بداية الحزب', 'ربع الحزب', 'نصف الحزب', 'ثلاثة أرباع الحزب'][
        quarter
    ];

    return (
        <details className="wn-quran-marker wn-quran-division">
            <summary>
                <span aria-hidden="true">۞ </span>
                {verse.startsJuz &&
                    `بداية الجزء ${verse.juz.toLocaleString('ar-EG')} · `}
                {label} {hizb}
            </summary>
            <p>
                هنا يبدأ هذا القسم. المصحف ٣٠ جزءًا، وكل جزء حزبان، وكل حزب أربعة
                أرباع. هذه علامات لتنظيم القراءة والحفظ؛ لا تستلزم سجودًا أو دعاءً
                مخصوصًا، ويمكنك متابعة التلاوة.
            </p>
        </details>
    );
}

export function QuranSajdaMarker() {
    return (
        <details className="wn-quran-marker wn-quran-sajda">
            <summary>
                <span aria-hidden="true">۩ </span>سجدة تلاوة — ماذا أفعل؟
            </summary>
            <p>
                هذه آية سجدة. سجود التلاوة سنة مؤكدة عند الجمهور، وواجب عند
                الحنفية. بحسب فتوى دار الإفتاء المصرية: تكون على وضوء، مستقبِلًا
                القبلة مع ستر العورة، وتكبّر وتسجد سجدة واحدة ثم تكبّر وترفع، دون
                ركوع أو تشهّد أو تسليم. وفي الصلاة تتبع إمامك.
            </p>
            <p>وفي السجود تقول: «سبحان ربي الأعلى»، ويمكنك الدعاء.</p>
            <p>
                إن تعذّر عليك السجود، ففي الذكر سعة: سبحان الله، والحمد لله، ولا
                إله إلا الله، والله أكبر.
            </p>
            <a
                href="https://www.dar-alifta.org/ar/fatwa/details/16497/حكم-سجود-التلاوة-بغير-وضوء"
                target="_blank"
                rel="noopener noreferrer"
            >
                شرح دار الإفتاء المصرية
            </a>
            {' · '}
            <a
                href="https://islamweb.net/ar/fatwa/414703"
                target="_blank"
                rel="noopener noreferrer"
            >
                ذكر السجود
            </a>
        </details>
    );
}

export function QuranMarkersGuide() {
    return (
        <details className="wn-card mt-3 wn-quran-guide">
            <summary className="wn-title">
                <span className="wn-section-icon">
                    <i className="bi bi-info-circle" aria-hidden="true" />
                </span>
                <span>
                    دليل علامات المصحف<small>افهم العلامة، واقرأ باطمئنان</small>
                </span>
                <i
                    className="bi bi-chevron-down wn-disclosure-arrow"
                    aria-hidden="true"
                />
            </summary>
            <p className="wn-caption mt-3">
                اضغط على علامة السجدة أو تقسيم الحزب داخل الصفحة لمعرفة معناها.
                علامات الوقف الموجودة داخل النص تساعدك على اختيار موضع التوقف
                واستئناف التلاوة.
            </p>
            <dl>
                <dt>۩ السجدة</dt>
                <dd>موضع سجود التلاوة؛ اضغط على العلامة لشرح العمل بها.</dd>
                <dt>۞ الحزب وأرباعه</dt>
                <dd>تقسيم للقراءة والحفظ، ولا يتطلب عملًا مخصوصًا.</dd>
                <dt>مـ · الوقف اللازم</dt>
                <dd>قف هنا للمحافظة على المعنى.</dd>
                <dt>لا · النهي عن الوقف</dt>
                <dd>صِل بما بعدها ما استطعت.</dd>
                <dt>ج · الوقف الجائز</dt>
                <dd>يجوز الوقف أو مواصلة القراءة.</dd>
                <dt>صلى · الوصل أولى</dt>
                <dd>الأفضل المواصلة، ويجوز الوقف.</dd>
                <dt>قلى · الوقف أولى</dt>
                <dd>الأفضل الوقف، ويجوز الوصل.</dd>
                <dt>∴ … ∴ · تعانق الوقف</dt>
                <dd>قف على أحد الموضعين، ولا تجمع الوقف عليهما.</dd>
            </dl>
            <p className="wn-caption">
                قد يختلف شكل بعض العلامات بحسب الخط وطبعة المصحف.
            </p>
            <a
                href="https://quran.tv/sus/tajweed/waqf-signs/"
                target="_blank"
                rel="noopener noreferrer"
            >
                شرح علامات الوقف
            </a>
        </details>
    );
}
