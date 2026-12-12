import { useState, type FormEvent } from 'react';
import { useReading } from '@/contexts/ReadingContext';

export default function ReadingAccount() {
    const reading = useReading();
    const [register, setRegister] = useState(false);
    const [reauthenticate, setReauthenticate] = useState(false);
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (
            await reading.account(register, {
                email,
                name,
                phone,
                password,
                password_confirmation: confirmation,
                device_name: 'Wanas',
            })
        ) {
            setReauthenticate(false);
            setPassword('');
            setConfirmation('');
        }
    }
    return (
        <section className="wn-card wn-form mb-3">
            <h2 className="wn-title">حسابك ومزامنة القراءة</h2>
            {reading.snapshot && !reauthenticate ? (
                <>
                    <p>
                        أهلًا {reading.snapshot.user.name} ·{' '}
                        {reading.snapshot.user.email}
                    </p>
                    <p className="wn-caption">
                        رقم التليفون:{' '}
                        {reading.snapshot.user.phone ?? 'لم يُضف بعد'}
                    </p>
                    {reading.snapshot.requires_verification && (
                        <div className="alert alert-warning" role="status">
                            <strong>
                                أكّد بريدك الإلكتروني لتفعيل القراءة والمزامنة.
                            </strong>
                            <p>
                                افتح رابط التأكيد المرسل إلى{' '}
                                {reading.snapshot.user.email}، ثم اضغط «تحقّق من
                                التأكيد».
                            </p>
                            <div className="d-flex gap-2 flex-wrap">
                                <button
                                    className="btn wn-btn-outline"
                                    type="button"
                                    disabled={reading.working}
                                    onClick={() =>
                                        void reading.resendVerification()
                                    }
                                >
                                    إعادة إرسال رابط التأكيد
                                </button>
                                <button
                                    className="btn wn-btn"
                                    type="button"
                                    disabled={reading.syncing}
                                    onClick={() => void reading.sync()}
                                >
                                    تحقّق من التأكيد
                                </button>
                            </div>
                        </div>
                    )}
                    <div className="d-flex gap-2 flex-wrap">
                        <button
                            className="btn wn-btn-outline"
                            type="button"
                            disabled={reading.syncing}
                            onClick={() => void reading.sync()}
                        >
                            مزامنة الآن
                        </button>
                        <button
                            className="btn wn-btn-outline"
                            type="button"
                            disabled={reading.working || reading.syncing}
                            onClick={() => void reading.logout()}
                        >
                            تسجيل الخروج
                        </button>
                        <button
                            type="button"
                            className="btn wn-btn-outline"
                            onClick={() => {
                                setRegister(false);
                                setReauthenticate(true);
                            }}
                        >
                            إعادة تسجيل الدخول
                        </button>
                    </div>
                    <p className="wn-caption mt-2" role="status">
                        {reading.syncing
                            ? 'جارٍ المزامنة…'
                            : reading.pending
                              ? `${reading.pending} تغييرات محفوظة على الجهاز بانتظار المزامنة`
                              : 'لا توجد تغييرات محلية بانتظار المزامنة.'}
                    </p>
                </>
            ) : (
                <>
                    <p className="wn-caption">
                        احفظ وردك وختماتك بحساب واحد على الموقع وسطح المكتب
                        والموبايل. فتح صفحة أو سماعها لا يُحسب قراءة.
                    </p>
                    {!reading.configured && (
                        <p className="alert alert-warning">
                            عنوان السيرفر المركزي غير مضبوط لهذه النسخة. يلزم
                            ضبط WANAS_SYNC_URL قبل تسجيل الدخول.
                        </p>
                    )}
                    <form onSubmit={(event) => void submit(event)}>
                        {register && (
                            <label className="d-block mb-2">
                                الاسم
                                <input
                                    required
                                    maxLength={100}
                                    className="form-control"
                                    autoComplete="name"
                                    value={name}
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                />
                            </label>
                        )}
                        {register && (
                            <label className="d-block mb-2">
                                رقم التليفون مع كود الدولة
                                <input
                                    required
                                    type="tel"
                                    dir="ltr"
                                    autoComplete="tel"
                                    maxLength={24}
                                    placeholder="+201012345678"
                                    className="form-control"
                                    value={phone}
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                />
                            </label>
                        )}
                        <label className="d-block mb-2">
                            البريد الإلكتروني
                            <input
                                required
                                type="email"
                                maxLength={254}
                                className="form-control"
                                autoComplete="username"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                            />
                        </label>
                        <label className="d-block mb-2">
                            كلمة المرور
                            <input
                                required
                                type="password"
                                maxLength={128}
                                minLength={register ? 8 : 1}
                                className="form-control"
                                autoComplete={
                                    register
                                        ? 'new-password'
                                        : 'current-password'
                                }
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                            />
                        </label>
                        {register && (
                            <label className="d-block mb-2">
                                تأكيد كلمة المرور
                                <input
                                    required
                                    type="password"
                                    maxLength={128}
                                    className="form-control"
                                    autoComplete="new-password"
                                    value={confirmation}
                                    onChange={(event) =>
                                        setConfirmation(event.target.value)
                                    }
                                />
                                <small className="wn-caption">
                                    ٨ أحرف على الأقل، تشمل حروفًا وأرقامًا.
                                </small>
                            </label>
                        )}
                        <div className="d-flex gap-2 flex-wrap">
                            <button
                                className="btn wn-btn"
                                disabled={
                                    !reading.ready ||
                                    reading.working ||
                                    !reading.configured
                                }
                            >
                                {reading.working
                                    ? 'جارٍ الاتصال…'
                                    : register
                                      ? 'إنشاء حساب'
                                      : 'تسجيل الدخول'}
                            </button>
                            <button
                                type="button"
                                className="btn wn-btn-outline"
                                onClick={() => setRegister(!register)}
                            >
                                {register
                                    ? 'لدي حساب بالفعل'
                                    : 'إنشاء حساب جديد'}
                            </button>
                        </div>
                    </form>
                </>
            )}
            {reading.notice && (
                <p className="wn-caption mt-3" role="status">
                    {reading.notice}
                </p>
            )}
            {reading.error && (
                <p className="alert alert-warning mt-3" role="alert">
                    {reading.error}
                </p>
            )}
            {reading.conflict && (
                <div className="d-flex gap-2 flex-wrap">
                    <button
                        type="button"
                        className="btn wn-btn"
                        onClick={() => void reading.resolve(true)}
                    >
                        اعتماد تعديلي على هذا الجهاز
                    </button>
                    <button
                        type="button"
                        className="btn wn-btn-outline"
                        onClick={() => void reading.resolve(false)}
                    >
                        اعتماد النسخة الموجودة على السيرفر
                    </button>
                </div>
            )}
            <p className="wn-caption mt-3 mb-0">
                البيانات المتزامنة محفوظة في حسابك. التغييرات المنتظرة قد تضيع
                إذا مُسحت بيانات الجهاز قبل المزامنة.
            </p>
        </section>
    );
}
