import { useState, type FormEvent } from 'react';
import { useReading } from '@/contexts/ReadingContext';

export default function ReadingAccount() {
    const reading = useReading();
    const [register, setRegister] = useState(false);
    const [reauthenticate, setReauthenticate] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [fields, setFields] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });
    const signedIn = !!reading.snapshot && !reauthenticate;
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (
            await reading.account(register, { ...fields, device_name: 'Wanas' })
        ) {
            setReauthenticate(false);
            setFields((previous) => ({
                ...previous,
                password: '',
                password_confirmation: '',
            }));
            setShowPassword(false);
        }
    }
    const pending = reading.pending > 0;
    const status = reading.snapshot?.requires_verification
        ? 'بانتظار تأكيد بريدك'
        : reading.conflict
          ? 'اختر القراءة التي تريد المتابعة منها'
          : reading.syncing
            ? 'نحفظ آخر تقدّم لك…'
            : pending
              ? 'قراءاتك محفوظة على هذا الجهاز'
              : reading.error
                ? 'تعذّر التأكد من آخر حفظ'
                : 'آخر نسخة من قراءاتك محفوظة في حسابك';
    return (
        <section
            className="wn-card wn-form mb-3 wn-account-card"
            aria-label="حسابي وحفظ القراءة"
        >
            <div className="wn-account-heading">
                <span className="wn-section-icon">
                    <i
                        className={`bi ${signedIn ? 'bi-person-check' : 'bi-person-heart'}`}
                        aria-hidden="true"
                    />
                </span>
                <div>
                    <h2 className="wn-title">
                        {signedIn
                            ? 'حسابي وقراءاتي'
                            : register
                              ? 'حساب صغير، وأثر يبقى'
                              : 'كمّل من حيث وصلت'}
                    </h2>
                    <p>
                        {signedIn
                            ? 'وردك وختمتك، معك أينما فتحت وَنَس'
                            : 'سجّل دخولك لتجد ختمتك وآخر موضع قراءة على أجهزتك.'}
                    </p>
                </div>
            </div>
            {signedIn && reading.snapshot ? (
                <>
                    <div className="wn-account-profile">
                        <span className="wn-account-avatar" aria-hidden="true">
                            {reading.snapshot.user.name.trim().slice(0, 1)}
                        </span>
                        <div>
                            <strong>أهلًا، {reading.snapshot.user.name}</strong>
                            <span dir="ltr">{reading.snapshot.user.email}</span>
                            <small dir="ltr">
                                {reading.snapshot.user.phone ??
                                    'لم يُضف رقم هاتف'}
                            </small>
                        </div>
                    </div>
                    {reading.snapshot.requires_verification && (
                        <div className="wn-account-verification" role="status">
                            <strong>
                                خطوة أخيرة: أكّد بريدك لحفظ تقدّمك في حسابك.
                            </strong>
                            <p>
                                افتح رابط التأكيد المرسل إلى{' '}
                                {reading.snapshot.user.email} ثم اضغط «تحقّق من
                                التأكيد».
                            </p>
                            <div className="wn-account-actions">
                                <button
                                    className="btn wn-btn"
                                    type="button"
                                    disabled={
                                        reading.syncing || reading.working
                                    }
                                    onClick={() => void reading.sync()}
                                >
                                    تحقّق من التأكيد
                                </button>
                                <button
                                    className="btn wn-btn-outline"
                                    type="button"
                                    disabled={
                                        reading.working || reading.syncing
                                    }
                                    onClick={() =>
                                        void reading.resendVerification()
                                    }
                                >
                                    إرسال الرابط مرة أخرى
                                </button>
                            </div>
                        </div>
                    )}
                    <div
                        className={`wn-account-save-status ${pending || reading.error || reading.conflict ? 'is-pending' : ''}`}
                        role="status"
                    >
                        <i
                            className={`bi ${reading.syncing ? 'bi-arrow-repeat' : pending || reading.error || reading.conflict ? 'bi-cloud-arrow-up' : 'bi-cloud-check'}`}
                            aria-hidden="true"
                        />
                        <div>
                            <strong>{status}</strong>
                            <p>
                                {pending
                                    ? 'ستُحفظ في حسابك تلقائيًا عند عودة الاتصال. لا تمسح بيانات التطبيق قبل اكتمال الحفظ.'
                                    : 'عند استخدام جهاز آخر، ادخل بنفس الحساب لتكمل قراءة ختمتك.'}
                            </p>
                        </div>
                    </div>
                    <div className="wn-account-actions">
                        <button
                            className="btn wn-btn-outline"
                            type="button"
                            disabled={reading.syncing || reading.working}
                            onClick={() => void reading.sync()}
                        >
                            <i
                                className="bi bi-arrow-repeat"
                                aria-hidden="true"
                            />{' '}
                            {reading.syncing
                                ? 'جارٍ تحديث قراءاتك…'
                                : 'تحديث قراءاتي'}
                        </button>
                        <button
                            className="btn wn-btn-outline"
                            type="button"
                            disabled={reading.working || reading.syncing}
                            onClick={() => void reading.logout()}
                        >
                            تسجيل الخروج
                        </button>
                    </div>
                    <details className="wn-account-help">
                        <summary>تواجه مشكلة في الدخول؟</summary>
                        <p>
                            لو انتهت جلسة الدخول، ادخل بنفس الحساب لاستعادة
                            الاتصال بقراءاتك.
                        </p>
                        <button
                            type="button"
                            className="btn wn-btn-outline"
                            disabled={reading.working || reading.syncing}
                            onClick={() => {
                                setRegister(false);
                                setReauthenticate(true);
                            }}
                        >
                            الدخول مرة أخرى
                        </button>
                    </details>
                </>
            ) : (
                <>
                    <div className="wn-account-benefits">
                        <span>
                            <i
                                className="bi bi-bookmark-heart"
                                aria-hidden="true"
                            />{' '}
                            آخر صفحة قرأتها
                        </span>
                        <span>
                            <i
                                className="bi bi-journal-check"
                                aria-hidden="true"
                            />{' '}
                            إنجاز وردك وختمتك
                        </span>
                        <span>
                            <i className="bi bi-laptop" aria-hidden="true" />{' '}
                            متابعة من أي جهاز
                        </span>
                    </div>
                    <div
                        className="wn-account-tabs"
                        role="group"
                        aria-label="الدخول إلى حسابك"
                    >
                        <button
                            type="button"
                            aria-pressed={!register}
                            disabled={reading.working}
                            onClick={() => {
                                setRegister(false);
                                setShowPassword(false);
                            }}
                        >
                            لدي حساب
                        </button>
                        <button
                            type="button"
                            aria-pressed={register}
                            disabled={reading.working}
                            onClick={() => {
                                setRegister(true);
                                setShowPassword(false);
                            }}
                        >
                            حساب جديد
                        </button>
                    </div>
                    {!reading.configured && (
                        <p className="alert alert-warning">
                            تسجيل الدخول غير متاح في هذه النسخة حاليًا. إعداد
                            الاتصال بخدمة الحسابات يحتاج إلى مراجعة.
                        </p>
                    )}
                    <form
                        className="wn-account-form"
                        onSubmit={(event) => void submit(event)}
                    >
                        {register && (
                            <label>
                                اسمك
                                <input
                                    className="form-control"
                                    required
                                    maxLength={100}
                                    autoComplete="name"
                                    value={fields.name}
                                    onChange={(event) =>
                                        setFields({
                                            ...fields,
                                            name: event.target.value,
                                        })
                                    }
                                />
                            </label>
                        )}
                        {register && (
                            <label>
                                رقم الهاتف
                                <input
                                    className="form-control"
                                    required
                                    type="tel"
                                    dir="ltr"
                                    autoComplete="tel"
                                    maxLength={24}
                                    placeholder="+201012345678"
                                    value={fields.phone}
                                    onChange={(event) =>
                                        setFields({
                                            ...fields,
                                            phone: event.target.value,
                                        })
                                    }
                                />
                                <small>
                                    اكتب رقمك مع كود الدولة، مثل ‎+20 لمصر.
                                </small>
                            </label>
                        )}
                        <label>
                            البريد الإلكتروني
                            <input
                                className="form-control"
                                required
                                type="email"
                                dir="ltr"
                                maxLength={254}
                                autoComplete={register ? 'email' : 'username'}
                                placeholder="name@example.com"
                                value={fields.email}
                                onChange={(event) =>
                                    setFields({
                                        ...fields,
                                        email: event.target.value,
                                    })
                                }
                            />
                        </label>
                        <label>
                            كلمة المرور
                            <input
                                className="form-control"
                                required
                                type={showPassword ? 'text' : 'password'}
                                dir="ltr"
                                maxLength={128}
                                minLength={register ? 8 : 1}
                                autoComplete={
                                    register
                                        ? 'new-password'
                                        : 'current-password'
                                }
                                value={fields.password}
                                onChange={(event) =>
                                    setFields({
                                        ...fields,
                                        password: event.target.value,
                                    })
                                }
                            />
                            {register && (
                                <small>
                                    ٨ أحرف على الأقل، تشمل حروفًا وأرقامًا.
                                </small>
                            )}
                        </label>
                        {register && (
                            <label>
                                أعد كتابة كلمة المرور
                                <input
                                    className="form-control"
                                    required
                                    type={showPassword ? 'text' : 'password'}
                                    dir="ltr"
                                    maxLength={128}
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={fields.password_confirmation}
                                    onChange={(event) =>
                                        setFields({
                                            ...fields,
                                            password_confirmation:
                                                event.target.value,
                                        })
                                    }
                                />
                            </label>
                        )}
                        <div className="wn-account-password-control">
                            <button
                                type="button"
                                aria-pressed={showPassword}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                <i
                                    className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                                    aria-hidden="true"
                                />{' '}
                                {showPassword
                                    ? 'إخفاء كلمة المرور'
                                    : 'إظهار كلمة المرور'}
                            </button>
                        </div>
                        <button
                            className="btn wn-btn wn-account-submit"
                            disabled={
                                !reading.ready ||
                                reading.working ||
                                !reading.configured
                            }
                        >
                            {reading.working
                                ? 'لحظات، نفتح حسابك…'
                                : register
                                  ? 'إنشاء حسابي'
                                  : 'الدخول ومتابعة قراءتي'}
                            <i
                                className="bi bi-arrow-left"
                                aria-hidden="true"
                            />
                        </button>
                        {reauthenticate && (
                            <button
                                className="btn wn-btn-outline mt-2"
                                type="button"
                                disabled={reading.working}
                                onClick={() => setReauthenticate(false)}
                            >
                                العودة إلى حسابي
                            </button>
                        )}
                    </form>
                </>
            )}
            {reading.notice && (
                <p className="wn-account-feedback" role="status">
                    {reading.notice}
                </p>
            )}
            {reading.error && (
                <p className="alert alert-warning mt-3" role="alert">
                    {reading.error}
                </p>
            )}
            {reading.conflict && (
                <div className="wn-account-conflict">
                    <h3>وجدنا اختلافًا بين هذا الجهاز وحسابك</h3>
                    <p>
                        اختر موضع القراءة وإعدادات التذكير التي تريد الاحتفاظ
                        بها؛ الصفحات التي أتممت قراءتها تظل مسجّلة.
                    </p>
                    <div className="wn-account-actions">
                        <button
                            type="button"
                            className="btn wn-btn"
                            disabled={reading.working || reading.syncing}
                            onClick={() => void reading.resolve(true)}
                        >
                            المتابعة من هذا الجهاز
                        </button>
                        <button
                            type="button"
                            className="btn wn-btn-outline"
                            disabled={reading.working || reading.syncing}
                            onClick={() => void reading.resolve(false)}
                        >
                            استخدام القراءة المحفوظة في حسابي
                        </button>
                    </div>
                </div>
            )}
            <p className="wn-account-footnote">
                <i className="bi bi-shield-check" aria-hidden="true" /> نحتفظ
                بتقدّم قراءتك لتعود إليه. فتح الصفحات أو الاستماع وحده لا يسجّل
                إنجازًا في الختمة.
            </p>
        </section>
    );
}
