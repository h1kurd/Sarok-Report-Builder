import type { Language, ReportDocumentContent } from '../types/report'

export interface SampleReportPack {
  sampleTitle: string
  sampleCourse: string
  sampleStudents: string[]
  sampleInstructor: string
  sampleStage: string
  content: ReportDocumentContent
}

export const SAMPLE_CYBERSECURITY_REPORT: Record<Language, SampleReportPack> = {
  en: {
    sampleTitle:
      'Zero-Trust Architecture and Intrusion Detection in Modern Enterprise Networks',
    sampleCourse: 'Network Security',
    sampleStudents: ['Ali Hassan Mohammed', 'Zainab Kareem Saeed'],
    sampleInstructor: 'Dr. Omar Al-Bayati',
    sampleStage: 'Second Stage – First Semester',
    content: {
      sections: [
        { type: 'h1', text: 'Introduction to Enterprise Network Security' },
        {
          type: 'paragraph',
          text: 'Modern academic and enterprise infrastructures rely on distributed cloud services, remote access endpoints, and interconnected IoT devices that dissolve traditional network perimeters.',
        },
        {
          type: 'paragraph',
          callout: true,
          text: 'Key Takeaway: Perimeter firewalls alone cannot stop lateral movement once an internal credential is compromised; continuous identity verification is mandatory.',
        },
        { type: 'h2', text: 'Evolution of the Cyber Threat Landscape' },
        {
          type: 'paragraph',
          text: 'Adversaries increasingly combine credential harvesting, lateral movement, and encrypted command-and-control channels to evade legacy signature-based firewalls.',
        },
        { type: 'h2', text: 'Core Security Objectives (CIA Triad)' },
        {
          type: 'list',
          items: [
            'Confidentiality through end-to-end encryption and strict access policies.',
            'Integrity via cryptographic hashing and tamper-evident audit logging.',
            'Availability protected by redundancy and DDoS mitigation.',
          ],
        },
        { type: 'h1', text: 'Zero-Trust Architecture Principles' },
        {
          type: 'paragraph',
          text: 'Zero-Trust eliminates implicit trust based on network location and enforces continuous verification for every user, device, and workload.',
        },
        { type: 'h2', text: 'Micro-Segmentation and Least Privilege' },
        {
          type: 'paragraph',
          text: 'Dividing enterprise networks into granular security zones contains potential breaches and restricts unauthorized east-west traffic.',
        },
        { type: 'h2', text: 'Continuous Authentication and Device Posture' },
        {
          type: 'table',
          headers: ['Control Pillar', 'Verification Mechanism', 'Primary Benefit'],
          rows: [
            ['Identity', 'MFA & Short-lived Tokens', 'Prevents credential replay'],
            ['Device', 'Endpoint Attestation', 'Blocks compromised hosts'],
            ['Network', 'mTLS & Micro-segmentation', 'Limits lateral movement'],
            ['Application', 'Policy-based API Gateways', 'Enforces least privilege'],
          ],
        },
        { type: 'h1', text: 'Intrusion Detection and Behavioral Analysis' },
        {
          type: 'paragraph',
          text: 'Complementing preventive Zero-Trust controls, modern Intrusion Detection Systems (IDS) analyze packet headers, flow metadata, and anomaly scores in real time.',
        },
        { type: 'h2', text: 'Signature-Based vs. Anomaly-Based Detection' },
        {
          type: 'paragraph',
          text: 'Hybrid engines combine deterministic rule matching for known CVEs with statistical baselines to flag zero-day exploitation attempts.',
        },
        { type: 'h2', text: 'Automated Incident Triage Pipeline' },
        {
          type: 'code',
          language: 'python',
          content:
            'def classify_alert(anomaly_score: float, critical_asset: bool) -> str:\n    if anomaly_score >= 0.85 or (critical_asset and anomaly_score >= 0.65):\n        return "CRITICAL_ISOLATE"\n    return "MONITOR_AND_LOG"',
        },
        { type: 'h1', text: 'Conclusion and Future Recommendations' },
        {
          type: 'paragraph',
          text: 'Adopting Zero-Trust principles alongside telemetry-driven intrusion detection provides a resilient defense-in-depth blueprint for contemporary cybersecurity engineering.',
        },
      ],
      references: [
        'Rose, S., Borchert, O., Mitchell, S., & Connelly, S. (2020). Zero Trust Architecture (NIST Special Publication 800-207). National Institute of Standards and Technology.',
        'Stallings, W., & Brown, L. (2023). Computer Security: Principles and Practice (5th ed.). Pearson Education.',
        'Scarfone, K., & Mell, P. (2012). Guide to Intrusion Detection and Prevention Systems (IDPS). NIST SP 800-94.',
      ],
    },
  },
  ar: {
    sampleTitle:
      'بنية الثقة الصفرية وأنظمة كشف التسلل في الشبكات المؤسسية الحديثة',
    sampleCourse: 'أمن الشبكات',
    sampleStudents: ['علي حسن محمد', 'زينب كريم سعيد'],
    sampleInstructor: 'د. عمر البياتي',
    sampleStage: 'المرحلة الثانية – الكورس الأول',
    content: {
      sections: [
        { type: 'h1', text: 'مقدمة في أمن الشبكات المؤسسية' },
        {
          type: 'paragraph',
          text: 'تعتمد البنى التحتية الحديثة على الخدمات السحابية الموزعة والوصول عن بُعد وأجهزة إنترنت الأشياء، مما أدى إلى تلاشي حدود الشبكة التقليدية.',
        },
        {
          type: 'paragraph',
          callout: true,
          text: 'ملاحظة هامة: لا تكفي جدران الحماية المحيطية وحدها لإيقاف الحركة الجانبية بعد اختراق بيانات الاعتماد الداخلية، لذا يُعد التحقق المستمر من الهوية ضرورة حتمية.',
        },
        { type: 'h2', text: 'تطور مشهد التهديدات السيبرانية' },
        {
          type: 'paragraph',
          text: 'يلجأ المهاجمون بشكل متزايد إلى سرقة بيانات الاعتماد والحركة الجانبية داخل الشبكة لتجاوز جدران الحماية التقليدية.',
        },
        { type: 'h2', text: 'الأهداف الأساسية لأمن المعلومات (مثلث CIA)' },
        {
          type: 'list',
          items: [
            'السرية عبر التشفير الشامل وسياسات التحكم بالوصول.',
            'السلامة باستخدام دوال التجزئة وسجلات التدقيق المحمية.',
            'التوافر عبر التكرار التشغيلي وصد هجمات حجب الخدمة.',
          ],
        },
        { type: 'h1', text: 'مبادئ بنية الثقة الصفرية' },
        {
          type: 'paragraph',
          text: 'تلغي بنية الثقة الصفرية الثقة الضمنية المبنية على موقع الشبكة، وتفرض التحقق المستمر لكل مستخدم وجهاز وطلب اتصال.',
        },
        { type: 'h2', text: 'التجزئة الدقيقة ومبدأ أقل الصلاحيات' },
        {
          type: 'paragraph',
          text: 'يساعد تقسيم الشبكة إلى مناطق أمنية معزولة على احتواء الاختراقات ومنع انتشارها بين الخوادم الداخلية.',
        },
        { type: 'h2', text: 'المصادقة المستمرة وفحص سلامة الأجهزة' },
        {
          type: 'table',
          headers: ['الركيزة الأمنية', 'آلية التحقق', 'الفائدة الرئيسية'],
          rows: [
            ['الهوية', 'المصادقة متعددة العوامل', 'منع انتحال الحسابات'],
            ['الجهاز', 'التحقق من سلامة الطرفية', 'حجب الأجهزة المخترقة'],
            ['الشبكة', 'تشفير mTLS والعزل الدقيق', 'تقييد الحركة الجانبية'],
            ['التطبيقات', 'بوابات API وفق السياسات', 'تطبيق مبدأ أقل الصلاحيات'],
          ],
        },
        { type: 'h1', text: 'أنظمة كشف التسلل والتحليل السلوكي' },
        {
          type: 'paragraph',
          text: 'تعمل أنظمة كشف التسلل الحديثة جنباً إلى جنب مع ضوابط الثقة الصفرية لتحليل الحزم والتنبيهات السلوكية في الزمن الحقيقي.',
        },
        { type: 'h2', text: 'الكشف المعتمد على التوقيع مقابل الكشف السلوكي' },
        {
          type: 'paragraph',
          text: 'تجمع المحركات الهجينة بين قواعد الكشف الدقيقة للثغرات المعروفة والنماذج الإحصائية لاكتشاف هجمات يوم الصفر.',
        },
        { type: 'h2', text: 'أتمتة فرز التنبيهات الأمنية' },
        {
          type: 'code',
          language: 'python',
          content:
            'def classify_alert(anomaly_score: float, critical_asset: bool) -> str:\n    if anomaly_score >= 0.85 or (critical_asset and anomaly_score >= 0.65):\n        return "CRITICAL_ISOLATE"\n    return "MONITOR_AND_LOG"',
        },
        { type: 'h1', text: 'الخاتمة والتوصيات المستقبلية' },
        {
          type: 'paragraph',
          text: 'يمثل دمج مبادئ الثقة الصفرية مع أنظمة كشف التسلل الذكية إطاراً عملياً للدفاع العميق في هندسة الأمن السيبراني.',
        },
      ],
      references: [
        'Rose, S., Borchert, O., Mitchell, S., & Connelly, S. (2020). Zero Trust Architecture (NIST SP 800-207). NIST.',
        'Stallings, W., & Brown, L. (2023). Computer Security: Principles and Practice (5th ed.). Pearson.',
        'Scarfone, K., & Mell, P. (2012). Guide to Intrusion Detection and Prevention Systems (IDPS). NIST SP 800-94.',
      ],
    },
  },
}
