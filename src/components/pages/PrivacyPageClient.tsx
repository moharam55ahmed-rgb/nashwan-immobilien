"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionRegistry } from "@/components/cms/SectionRegistry";
import { CmsPageData, CmsSection } from "@/lib/api";
import { useLanguage } from "@/context/LanguageContext";

interface PrivacyPageClientProps {
  cmsPage: CmsPageData | null;
  cmsSections: CmsSection[] | null;
}

export function PrivacyPageClient({ cmsPage, cmsSections }: PrivacyPageClientProps) {
  const { lang, t, tr, isRtl } = useLanguage();

  const pageTitle =
    lang === "ar"
      ? cmsPage?.title_ar || t("footer.privacy")
      : lang === "de"
      ? cmsPage?.title_de || "Datenschutzerklärung"
      : cmsPage?.title || "Privacy Policy";

  const pageSubtitle =
    lang === "ar"
      ? cmsPage?.seo?.meta_description_ar ||
        "معلومات حول جمع ومعالجة البيانات الشخصية وفق اللائحة العامة لحماية البيانات (GDPR / DSGVO)"
      : lang === "de"
      ? cmsPage?.seo?.meta_description_de ||
        "Informationen zur Erhebung und Verarbeitung personenbezogener Daten gemäß DSGVO"
      : cmsPage?.seo?.meta_description ||
        "Information regarding the collection and processing of personal data under GDPR / DSGVO";

  return (
    <div className="min-h-screen bg-[#F8F7F5] text-[#1C1C1C] flex flex-col justify-between selection:bg-[#D10101] selection:text-white overflow-x-clip">
      <Navbar />

      <main className="pt-32 sm:pt-36 pb-24 max-w-[1000px] w-full mx-auto px-6 md:px-8 flex-1">
        {/* Breadcrumb & Header */}
        <div className="mb-12 pb-8 border-b border-[#E5E3E0]">
          <div className="flex items-center gap-2 text-sm text-[#8E8B85] mb-4">
            <Link href="/" className="hover:text-[#1C1C1C] transition-colors">
              {t("nav.home")}
            </Link>
            <span>/</span>
            <span className="text-[#1C1C1C] font-medium">{t("footer.privacy")}</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-wider text-[#D10101] block mb-2">
            {tr("Datenschutz", "Data Protection", "حماية البيانات")}
          </span>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight text-[#1C1C1C]"
            style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
          >
            {pageTitle}
          </h1>
          <p className="text-sm text-[#8E8B85] mt-2">{pageSubtitle}</p>
        </div>

        {cmsSections && cmsSections.length > 0 ? (
          <div className="space-y-8">
            {cmsSections.map((section) => (
              <SectionRegistry key={section.id} section={section} />
            ))}
          </div>
        ) : (
          /* Content Card */
          <div className="bg-white rounded-[32px] p-8 sm:p-12 border border-[#E5E3E0] shadow-sm space-y-10 text-sm sm:text-base text-[#6E6B68] leading-relaxed">
            {/* Controller */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr(
                  "1. Verantwortliche Stelle",
                  "1. Data Controller",
                  "1. الجهة المسؤولة عن البيانات"
                )}
              </h2>
              <p>
                {tr(
                  "Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) und anderer nationaler Datenschutzgesetze der Mitgliedsstaaten sowie sonstiger datenschutzrechtlicher Bestimmungen ist:",
                  "The controller within the meaning of the General Data Protection Regulation (GDPR / DSGVO) and other national data protection laws is:",
                  "الجهة المسؤولة وفق اللائحة العامة لحماية البيانات (GDPR / DSGVO) وقوانين حماية البيانات الوطنية هي:"
                )}
              </p>
              <div className="bg-[#F8F7F5] p-5 rounded-2xl border border-[#E5E3E0] space-y-1">
                <p>
                  <strong className="text-[#1C1C1C]">
                    {tr("Nashwan Immobilien", "Nashwan Immobilien", "نشوان للعقارات")}
                  </strong>
                </p>
                <p>{tr("Inhaber: Nashwan Darman", "Owner: Nashwan Darman", "المالك: نشوان درمان")}</p>
                <p>
                  {tr(
                    "Hinter Den Bergen 14A, 68766 Hockenheim, Deutschland",
                    "Hinter Den Bergen 14A, 68766 Hockenheim, Germany",
                    "هينتر دين بيرغن 14A، 68766 هوكنهايم، ألمانيا"
                  )}
                </p>
                <p>
                  {tr("Telefon:", "Phone:", "الهاتف:")}{" "}
                  <a
                    href="tel:+4917663262176"
                    dir="ltr"
                    className="text-[#D10101] font-semibold hover:underline inline-block"
                  >
                    +49 176 63262176
                  </a>
                </p>
                <p>
                  {tr("E-Mail:", "Email:", "البريد الإلكتروني:")}{" "}
                  <a
                    href="mailto:info@nashwan-immobilien.de"
                    dir="ltr"
                    className="text-[#D10101] font-semibold hover:underline inline-block"
                  >
                    info@nashwan-immobilien.de
                  </a>
                </p>
              </div>
            </section>

            {/* Collection of Data */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr(
                  "2. Datenerfassung auf dieser Website",
                  "2. Data Collection on This Website",
                  "2. جمع البيانات على هذا الموقع"
                )}
              </h2>
              <p>
                <strong className="text-[#1C1C1C]">
                  {tr(
                    "Kontaktformular und E-Mail-Anfragen:",
                    "Contact Form and Email Inquiries:",
                    "نموذج التواصل والاستفسارات عبر البريد:"
                  )}
                </strong>{" "}
                {tr(
                  "Wenn Sie uns per Kontaktformular oder E-Mail Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert. Diese Daten geben wir nicht ohne Ihre Einwilligung weiter (Rechtsgrundlage: Art. 6 Abs. 1 lit. b DSGVO).",
                  "When you send us inquiries via the contact form or email, your details from the inquiry form including the contact information provided are stored by us for the purpose of processing the inquiry and for follow-up questions. We do not share this data without your consent (legal basis: Art. 6(1)(b) GDPR).",
                  "عند إرسال استفسارات إلينا عبر نموذج التواصل أو البريد الإلكتروني، يتم حفظ بياناتك التي أدخلتها لغرض معالجة الاستفسار ومتابعة أي أسئلة لاحقة، ولا نشارك هذه البيانات دون موافقتك (الأساس القانوني: المادة 6 الفقرة 1 ب من اللائحة الأوروبية لحماية البيانات)."
                )}
              </p>
              <p>
                <strong className="text-[#1C1C1C]">
                  {tr("Server-Log-Dateien:", "Server Log Files:", "ملفات سجل الخادم:")}
                </strong>{" "}
                {tr(
                  "Der Provider der Seiten erhebt und speichert automatisch Informationen in so genannten Server-Log-Dateien, die Ihr Browser automatisch an uns übermittelt (Browsertyp, Betriebssystem, Referrer URL, Hostname des zugreifenden Rechners, Uhrzeit der Serveranfrage). Diese Daten sind nicht bestimmten Personen zuordenbar.",
                  "The website provider automatically collects and stores information in server log files that your browser automatically transmits to us (browser type, operating system, referrer URL, hostname, time of server request). This data cannot be attributed to specific individuals.",
                  "يقوم مزود الاستضافة بجمع وتخزين معلومات تقنية تلقائياً في سجلات الخادم يرسلها متصفحك (مثل نوع المتصفح ونظام التشغيل ووقت الطلب)، ولا يمكن ربط هذه البيانات بأشخاص محددين."
                )}
              </p>
            </section>

            {/* Rights */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr("3. Ihre Betroffenenrechte", "3. Your Rights as a Data Subject", "3. حقوقك المتعلقة بالبيانات")}
              </h2>
              <p>
                {tr(
                  "Sie haben jederzeit das Recht auf unentgeltliche Auskunft über Ihre gespeicherten personenbezogenen Daten, deren Herkunft und Empfänger und den Zweck der Datenverarbeitung sowie ein Recht auf Berichtigung, Sperrung oder Löschung dieser Daten.",
                  "You have the right at any time to receive free information about your stored personal data, its origin and recipients, and the purpose of processing, as well as the right to rectification, restriction, or erasure of this data.",
                  "يحق لك في أي وقت الحصول مجاناً على معلومات حول بياناتك الشخصية المخزنة ومصدرها والغرض من معالجتها، وكذلك الحق في تصحيحها أو تقييد معالجتها أو حذفها."
                )}
              </p>
              <ul className="list-disc ps-6 space-y-1">
                <li>{tr("Recht auf Auskunft (Art. 15 DSGVO)", "Right of access (Art. 15 GDPR)", "الحق في الاطلاع على البيانات (المادة 15 GDPR)")}</li>
                <li>{tr("Recht auf Berichtigung (Art. 16 DSGVO)", "Right to rectification (Art. 16 GDPR)", "الحق في التصحيح (المادة 16 GDPR)")}</li>
                <li>{tr("Recht auf Löschung (Art. 17 DSGVO)", "Right to erasure (Art. 17 GDPR)", "الحق في الحذف (المادة 17 GDPR)")}</li>
                <li>{tr("Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)", "Right to restriction of processing (Art. 18 GDPR)", "الحق في تقييد المعالجة (المادة 18 GDPR)")}</li>
                <li>{tr("Recht auf Datenübertragbarkeit (Art. 20 DSGVO)", "Right to data portability (Art. 20 GDPR)", "الحق في نقل البيانات (المادة 20 GDPR)")}</li>
                <li>{tr("Widerspruchsrecht (Art. 21 DSGVO)", "Right to object (Art. 21 GDPR)", "الحق في الاعتراض (المادة 21 GDPR)")}</li>
              </ul>
            </section>

            {/* SSL Encryption */}
            <section className="space-y-3">
              <h2
                className="text-xl font-bold text-[#1C1C1C]"
                style={{ fontFamily: isRtl ? "var(--font-cairo), sans-serif" : "var(--font-manrope)" }}
              >
                {tr("4. SSL- bzw. TLS-Verschlüsselung", "4. SSL / TLS Encryption", "4. تشفير SSL / TLS")}
              </h2>
              <p>
                {tr(
                  "Diese Seite nutzt aus Sicherheitsgründen und zum Schutz der Übertragung vertraulicher Inhalte eine SSL- bzw. TLS-Verschlüsselung. Eine verschlüsselte Verbindung erkennen Sie daran, dass die Adresszeile des Browsers von „http://“ auf „https://“ wechselt und an dem Schloss-Symbol in Ihrer Browserzeile.",
                  "For security reasons and to protect the transmission of confidential content, this site uses SSL or TLS encryption. You can recognize an encrypted connection by the browser address bar changing from 'http://' to 'https://' and by the lock symbol in your browser bar.",
                  "لأسباب أمنية ولحماية نقل البيانات السرية، يستخدم هذا الموقع تشفير SSL / TLS، ويمكنك التحقق من ذلك عبر وجود رمز القفل وبداية العنوان بـ https://."
                )}
              </p>
            </section>
          </div>
        )}
      </main>

      <div className="h-24" />
      <Footer />
    </div>
  );
}
