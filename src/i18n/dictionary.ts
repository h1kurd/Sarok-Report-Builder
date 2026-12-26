import type {
  DetectedInputFormat,
  FontDensity,
  InteriorTheme,
  ReportLanguage,
  UiLanguage,
} from '../types/report'

/**
 * Report-level strings strictly bound to `reportLang` ('en' | 'ar').
 * Used ONLY inside printable A4 pages (Cover, TOC, Body) and PDF/DOCX exports.
 */
export interface ReportDictionary {
  coverCoursePrefix: string
  coverPreparedBySingular: string
  coverPreparedByPlural: string
  coverInstructorPrefix: string
  coverStagePrefix: string
  coverDatePrefix: string
  tocHeading: string
  tocSubtitle: string
  tocSectionColumn: string
  tocPageColumn: string
  tocEmptyState: string
  referencesTitle: string
  figurePrefix: string
  pageOfLabel: (current: number, total: number) => string
  logoAltFallback: string
}

export const REPORT_DICTIONARY: Record<ReportLanguage, ReportDictionary> = {
  en: {
    coverCoursePrefix: 'Course',
    coverPreparedBySingular: 'Prepared by',
    coverPreparedByPlural: 'Prepared by',
    coverInstructorPrefix: 'Instructor',
    coverStagePrefix: 'Stage / Semester',
    coverDatePrefix: 'Submission Date',
    tocHeading: 'Table of Contents',
    tocSubtitle: 'Automatically synced with paginated report headings and references',
    tocSectionColumn: 'Section',
    tocPageColumn: 'Page',
    tocEmptyState: 'No headings available yet.',
    referencesTitle: 'References',
    figurePrefix: 'Figure',
    pageOfLabel: (current, total) => `Page ${current} of ${total}`,
    logoAltFallback: 'University Logo',
  },
  ar: {
    coverCoursePrefix: 'المادة',
    coverPreparedBySingular: 'إعداد الطالب',
    coverPreparedByPlural: 'إعداد الطلاب',
    coverInstructorPrefix: 'بإشراف',
    coverStagePrefix: 'المرحلة / الكورس',
    coverDatePrefix: 'تاريخ التسليم',
    tocHeading: 'فهرس المحتويات',
    tocSubtitle: 'متزامن تلقائياً مع أرقام صفحات العناوين والمصادر',
    tocSectionColumn: 'العنوان',
    tocPageColumn: 'الصفحة',
    tocEmptyState: 'لا توجد عناوين متاحة بعد.',
    referencesTitle: 'المصادر',
    figurePrefix: 'الشكل',
    pageOfLabel: (current, total) => `صفحة ${current} من ${total}`,
    logoAltFallback: 'شعار الجامعة',
  },
}

/**
 * UI-level strings strictly bound to `uiLang` ('en' | 'ar' | 'ku').
 * Controls navigation, tabs, buttons, forms, drawers, modals, status bar, and alerts.
 */
export interface UiDictionary {
  appName: string
  appTagline: string
  appLanguageLabel: string
  reportLanguageLabel: string
  reportLanguageOptions: {
    ar: string
    en: string
  }
  themeToggle: {
    darkMode: string
    lightMode: string
    switchToLight: string
    switchToDark: string
  }
  generateAiPromptBtn: string
  generateAiPromptShort: string
  myReportsBtn: string
  tabs: {
    settings: string
    reportInfo: string
    content: string
    preview: string
  }
  statusBar: {
    autoSaved: string
    wordsCount: (count: number) => string
    pagesCount: (count: number) => string
    missingMetaWarning: string
  }
  library: {
    drawerTitle: string
    drawerSubtitle: string
    newReportBtn: string
    openLabel: string
    duplicateBtn: string
    deleteBtn: string
    confirmDeletePrompt: string
    confirmYes: string
    confirmCancel: string
    activeBadge: string
    untitledReport: string
    editedLabel: string
    countLabel: (n: number) => string
    closeLabel: string
  }
  settings: {
    pageTitle: string
    pageSubtitle: string
    panelTitle: string
    panelDescription: string
    expandPanel: string
    collapsePanel: string
    savedAutomatically: string
    resetPresets: string
    storageQuotaError: string
    fields: {
      ministryAr: string
      ministryArPlaceholder: string
      ministryEn: string
      ministryEnPlaceholder: string
      universityAr: string
      universityArPlaceholder: string
      universityEn: string
      universityEnPlaceholder: string
      collegeAr: string
      collegeArPlaceholder: string
      collegeEn: string
      collegeEnPlaceholder: string
      departmentAr: string
      departmentArPlaceholder: string
      departmentEn: string
      departmentEnPlaceholder: string
      logoLabel: string
      logoDefaultBadge: string
      logoCustomBadge: string
      logoHint: string
      uploadLogo: string
      changeLogo: string
      restoreDefaultLogo: string
      removeLogo: string
      logoTooLargeError: string
      logoInvalidTypeError: string
      defaultLogoActiveText: string
      noLogoSelected: string
    }
    groupLabels: {
      arabicColumn: string
      englishColumn: string
    }
    collapsedEmptyHint: string
    activeHeaderCardTitle: string
    activeHeaderCardSubtitle: string
    notSetYet: string
  }
  reportInfo: {
    pageTitle: string
    pageSubtitle: string
    loadSampleBtn: string
    clearInfo: string
    fields: {
      title: string
      titlePlaceholder: string
      titleSyncedHint: string
      department: string
      departmentPlaceholder: string
      departmentFromSettingsTag: string
      departmentResetToPreset: string
      courseName: string
      courseNamePlaceholder: string
      studentsLabel: string
      studentPlaceholder: string
      studentExtraPlaceholder: string
      addStudentBtn: string
      removeStudentLabel: string
      studentsJoinedPreview: string
      instructorName: string
      instructorNamePlaceholder: string
      stageSemester: string
      stageSemesterOptional: string
      stageSemesterPlaceholder: string
      submissionDate: string
      showDateToggle: string
      hideDateToggle: string
    }
  }
  content: {
    pageTitle: string
    pageSubtitle: string
    aiCardTitle: string
    aiCardDescription: string
    aiCardAction: string
    modeRawTab: string
    modeVisualTab: string
    inputHubTitle: string
    inputHubSubtitle: string
    uploadFileBtn: string
    pasteClipboardBtn: string
    loadSampleBtn: string
    acceptedFilesHint: string
    textareaLabel: string
    textareaPlaceholder: string
    charCountLabel: (count: number) => string
    codeLtrBadge: string
    clearContentBtn: string
    viewPreviewBtn: string
    formatLabels: Record<DetectedInputFormat, string>
    statsSummary: (headings: number, blocks: number, refs: number) => string
    fileLoadedBanner: (fileName: string) => string
    clipboardPastedBanner: (charCount: number) => string
    sampleLoadedBanner: string
    errors: {
      invalidJsonTitle: string
      invalidJsonHint: string
      truncatedJsonTitle: string
      truncatedJsonHint: string
      clipboardEmpty: string
      clipboardDenied: string
      emptyContent: string
      unsupportedFile: string
      docxFailed: string
      imageTooLarge: string
      imageInvalidType: string
    }
    imageSlots: {
      sectionTitle: string
      sectionSubtitle: string
      optionalBadge: string
      uploadPhotoBtn: string
      changePhotoBtn: string
      removePhotoBtn: string
      deleteSlotBtn: string
      skippedNote: string
      uploadedBadge: string
    }
    manualImage: {
      triggerBtn: string
      panelTitle: string
      afterSectionLabel: string
      captionLabel: string
      captionPlaceholder: string
      choosePhotoLabel: string
      insertBtn: string
      cancelBtn: string
      sectionStartOption: string
      noFileSelectedError: string
    }
    visualEditor: {
      title: string
      subtitle: string
      emptyState: string
      moveUp: string
      moveDown: string
      deleteBlock: string
      addBlockLabel: string
      calloutToggle: string
      addItemBtn: string
      addRowBtn: string
      addColBtn: string
      removeColBtn: string
      codeLanguageLabel: string
      imageCaptionLabel: string
      referencesCardTitle: string
      addReferenceBtn: string
      referencePlaceholder: string
      blockTypes: {
        h1: string
        h2: string
        paragraph: string
        list: string
        table: string
        code: string
        image: string
      }
    }
  }
  preview: {
    pageTitle: string
    pageSubtitle: string
    printLayoutToggle: string
    mobileViewToggle: string
    zoomOutLabel: string
    zoomInLabel: string
    zoomFitLabel: string
    zoom100Label: string
    interiorThemeLabel: string
    interiorThemes: Record<InteriorTheme, string>
    fontDensityLabel: string
    fontDensities: Record<FontDensity, string>
    pageBadge: (pageNumber: number) => string
    coverPageLabel: string
    tocPageLabel: string
    bodyPageLabel: (pageNumber: number) => string
    pageOfLabel: (current: number, total: number) => string
    exportPdfBtn: string
    exportingPdfBtn: string
    vectorPrintBtn: string
    pdfExportSuccess: (fileName: string) => string
    pdfExportErrorPrefix: string
    printBgGraphicsHint: string
  }
  aiModal: {
    title: string
    subtitle: (reportLangLabel: string) => string
    closeLabel: string
    topicLabel: string
    topicPlaceholder: string
    topicSyncedNote: string
    includeImagesLabel: string
    includeImagesHelp: string
    includeImagesOffTag: string
    includeImagesOnTag: string
    outputLabel: string
    outputLanguageTag: (lang: ReportLanguage) => string
    copyButton: string
    copiedButton: string
    copyFailedMessage: string
    enterTopicHint: string
    worksWithNote: string
  }
}

export const UI_DICTIONARY: Record<UiLanguage, UiDictionary> = {
  en: {
    appName: 'Academic Report Builder',
    appTagline: 'University Formatting Studio',
    appLanguageLabel: 'App Language',
    reportLanguageLabel: 'Report Language',
    reportLanguageOptions: {
      ar: 'Arabic Report (RTL)',
      en: 'English Report (LTR)',
    },
    themeToggle: {
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
      switchToLight: 'Switch to Light Mode',
      switchToDark: 'Switch to Dark Mode',
    },
    generateAiPromptBtn: 'Generate AI Prompt',
    generateAiPromptShort: 'AI Prompt',
    myReportsBtn: 'My Reports',
    tabs: {
      settings: 'Settings',
      reportInfo: 'Report Info',
      content: 'Content',
      preview: 'Preview',
    },
    statusBar: {
      autoSaved: 'Auto-saved',
      wordsCount: (count) => `${count} words`,
      pagesCount: (count) => `${count} A4 pages`,
      missingMetaWarning: 'Add Student / Instructor name before export',
    },
    library: {
      drawerTitle: 'My Reports',
      drawerSubtitle: 'Locally saved reports auto-synced on every edit.',
      newReportBtn: '+ New Report',
      openLabel: 'Open',
      duplicateBtn: 'Duplicate',
      deleteBtn: 'Delete',
      confirmDeletePrompt: 'Delete this report?',
      confirmYes: 'Delete',
      confirmCancel: 'Cancel',
      activeBadge: 'Active',
      untitledReport: 'Untitled Report',
      editedLabel: 'Edited',
      countLabel: (n) => `${n} saved`,
      closeLabel: 'Close drawer',
    },
    settings: {
      pageTitle: 'University Settings',
      pageSubtitle:
        'Configure your institutional presets once. They automatically populate every Arabic or English report.',
      panelTitle: 'University Settings',
      panelDescription:
        'Bilingual ministry, university, college, department presets and university shield logo.',
      expandPanel: 'Expand',
      collapsePanel: 'Collapse',
      savedAutomatically: 'Auto-saved',
      resetPresets: 'Restore Defaults',
      storageQuotaError:
        'Browser storage limit reached. Try uploading a smaller logo image (under 1.5 MB).',
      fields: {
        ministryAr: 'Ministry Name (Arabic)',
        ministryArPlaceholder: 'مثال: وزارة التعليم العالي والبحث العلمي',
        ministryEn: 'Ministry Name (English)',
        ministryEnPlaceholder:
          'e.g. Ministry of Higher Education and Scientific Research',
        universityAr: 'University Name (Arabic)',
        universityArPlaceholder: 'مثال: جامعة باباكركر الأهلية',
        universityEn: 'University Name (English)',
        universityEnPlaceholder: 'e.g. Baba Gurgur University',
        collegeAr: 'College Name (Arabic)',
        collegeArPlaceholder: 'مثال: الكلية التقنية الهندسية',
        collegeEn: 'College Name (English)',
        collegeEnPlaceholder: 'e.g. College of Engineering Technologies',
        departmentAr: 'Default Department (Arabic)',
        departmentArPlaceholder: 'مثال: قسم هندسة الأمن السيبراني',
        departmentEn: 'Default Department (English)',
        departmentEnPlaceholder: 'e.g. Department of Cybersecurity',
        logoLabel: 'University Logo',
        logoDefaultBadge: 'Built-in Default',
        logoCustomBadge: 'Custom Logo',
        logoHint:
          'Official Baba Gurgur University shield is active by default. Change or remove anytime.',
        uploadLogo: 'Upload Logo',
        changeLogo: 'Change Logo',
        restoreDefaultLogo: 'Use Default',
        removeLogo: 'Remove',
        logoTooLargeError: 'Logo must be 1.5 MB or smaller.',
        logoInvalidTypeError: 'Please upload a valid PNG, JPG, SVG, or WebP image.',
        defaultLogoActiveText:
          'Using built-in Baba Gurgur University shield logo.',
        noLogoSelected: 'Logo hidden — cover page renders cleanly without a logo.',
      },
      groupLabels: {
        arabicColumn: 'Arabic Header Fields',
        englishColumn: 'English Header Fields',
      },
      collapsedEmptyHint: 'Expand to configure university header presets.',
      activeHeaderCardTitle: 'Active Report Language Header Preview',
      activeHeaderCardSubtitle:
        'Reflects the currently selected Report Language (Arabic or English).',
      notSetYet: 'Not set',
    },
    reportInfo: {
      pageTitle: 'Report Information',
      pageSubtitle:
        'Fill variable cover details for this report. All changes auto-save to My Reports.',
      loadSampleBtn: 'Load Sample',
      clearInfo: 'Clear Fields',
      fields: {
        title: 'Report Title',
        titlePlaceholder:
          'e.g. Zero-Trust Architecture in Modern Enterprise Networks',
        titleSyncedHint: 'Syncs automatically with AI Prompt Generator.',
        department: 'Department',
        departmentPlaceholder: 'e.g. Department of Cybersecurity',
        departmentFromSettingsTag: 'From Settings',
        departmentResetToPreset: 'Reset to default',
        courseName: 'Course / Subject',
        courseNamePlaceholder: 'e.g. Operating Systems',
        studentsLabel: 'Student Name(s)',
        studentPlaceholder: 'e.g. Ali Hassan Mohammed',
        studentExtraPlaceholder: 'Additional student name',
        addStudentBtn: 'Add Student',
        removeStudentLabel: 'Remove student',
        studentsJoinedPreview: 'Cover format:',
        instructorName: 'Instructor',
        instructorNamePlaceholder: 'e.g. Dr. Omar Al-Bayati',
        stageSemester: 'Stage / Semester',
        stageSemesterOptional: 'Optional',
        stageSemesterPlaceholder: 'e.g. Second Stage – First Semester',
        submissionDate: 'Submission Date',
        showDateToggle: 'Shown on cover',
        hideDateToggle: 'Hidden on cover',
      },
    },
    content: {
      pageTitle: 'Report Content',
      pageSubtitle:
        'Paste JSON/Markdown/HTML, upload a file, or edit sections visually without touching code.',
      aiCardTitle: 'AI Content Prompt Generator',
      aiCardDescription:
        'Create a strict JSON-only prompt in your active Report Language for Gemini or ChatGPT.',
      aiCardAction: 'Generate AI Prompt',
      modeRawTab: 'Raw Input / Import',
      modeVisualTab: 'Visual Quick Edit',
      inputHubTitle: 'Smart Content Input',
      inputHubSubtitle:
        'Auto-detects fenced JSON, Markdown, raw HTML, and Word (.docx) documents.',
      uploadFileBtn: 'Upload File',
      pasteClipboardBtn: 'Paste from Clipboard',
      loadSampleBtn: 'Load Sample Report',
      acceptedFilesHint: 'Accepts .json, .md, .txt, .html, .docx',
      textareaLabel: 'Paste JSON, Markdown, Plain Text, or HTML',
      textareaPlaceholder:
        'Paste AI JSON output (even inside ```json ... ```), Markdown (# Heading, tables, code), raw HTML, or plain text...',
      charCountLabel: (count) => `${count.toLocaleString('en-US')} characters`,
      codeLtrBadge: 'LTR · Code Mode',
      clearContentBtn: 'Clear',
      viewPreviewBtn: 'Open Preview',
      formatLabels: {
        sample: 'Cybersecurity Sample',
        json: 'JSON (Auto-Detected)',
        markdown: 'Markdown / AI Text',
        html: 'HTML (DOMParser)',
        docx: 'Word (.docx)',
        txt: 'Plain Text (.txt)',
      },
      statsSummary: (headings, blocks, refs) =>
        `${headings} headings · ${blocks} blocks · ${refs} references`,
      fileLoadedBanner: (fileName) => `Imported "${fileName}" successfully.`,
      clipboardPastedBanner: (charCount) =>
        `Pasted ${charCount.toLocaleString('en-US')} characters directly from clipboard.`,
      sampleLoadedBanner: 'Loaded realistic Cybersecurity sample report.',
      errors: {
        invalidJsonTitle: 'JSON Syntax Issue Detected',
        invalidJsonHint:
          'Check for missing commas, unclosed quotes, or paste plain Markdown instead.',
        truncatedJsonTitle: 'Pasted JSON Appears Cut Off / Truncated',
        truncatedJsonHint:
          'Your phone keyboard or clipboard may have truncated this long text. Use the "Paste from Clipboard" button above (reads full text without keyboard limits) or save and upload it as a .json or .txt file.',
        clipboardEmpty: 'Your clipboard is currently empty.',
        clipboardDenied:
          'Browser blocked direct clipboard access. Paste manually into the box or upload a .json / .txt file.',
        emptyContent:
          'No structured sections found. Add headings/paragraphs or upload a file.',
        unsupportedFile:
          'Unsupported file format. Upload .json, .md, .txt, .html, or .docx.',
        docxFailed: 'Could not read this .docx file.',
        imageTooLarge: 'Image must be 4 MB or smaller.',
        imageInvalidType: 'Please upload a valid PNG, JPG, WebP, or GIF image.',
      },
      imageSlots: {
        sectionTitle: 'Optional Image Slots',
        sectionSubtitle:
          'Attach photos below or skip any slot — skipped images are silently omitted from preview & exports.',
        optionalBadge: 'Optional',
        uploadPhotoBtn: 'Upload Photo',
        changePhotoBtn: 'Change Photo',
        removePhotoBtn: 'Remove Photo',
        deleteSlotBtn: 'Delete Slot',
        skippedNote: 'Skipped — omitted cleanly from preview & exports',
        uploadedBadge: 'Attached',
      },
      manualImage: {
        triggerBtn: '+ Insert Image After Section',
        panelTitle: 'Attach an Image After Any Section',
        afterSectionLabel: 'Insert After Section',
        captionLabel: 'Figure Caption',
        captionPlaceholder: 'e.g. Zero-Trust Network Segmentation Diagram',
        choosePhotoLabel: 'Choose Image File',
        insertBtn: 'Insert Image',
        cancelBtn: 'Cancel',
        sectionStartOption: 'At beginning of report',
        noFileSelectedError: 'Please choose an image file first.',
      },
      visualEditor: {
        title: 'Visual Quick Editor',
        subtitle:
          'Edit headings, paragraphs, lists, tables, code, and references directly — changes sync live to Preview and exports.',
        emptyState: 'No blocks yet. Add a block below or load the sample report.',
        moveUp: 'Move up',
        moveDown: 'Move down',
        deleteBlock: 'Delete block',
        addBlockLabel: 'Add Block',
        calloutToggle: 'Callout Box',
        addItemBtn: '+ Add Item',
        addRowBtn: '+ Add Row',
        addColBtn: '+ Col',
        removeColBtn: '− Col',
        codeLanguageLabel: 'Language',
        imageCaptionLabel: 'Figure Caption',
        referencesCardTitle: 'References',
        addReferenceBtn: '+ Add Reference',
        referencePlaceholder: 'e.g. Author, A. (2024). Title. Publisher.',
        blockTypes: {
          h1: 'H1',
          h2: 'H2',
          paragraph: 'Paragraph',
          list: 'List',
          table: 'Table',
          code: 'Code',
          image: 'Image',
        },
      },
    },
    preview: {
      pageTitle: 'Preview & Export',
      pageSubtitle:
        'Inspect exact A4 Print Layout, customize interior theme & density, and export PDF or Word.',
      printLayoutToggle: 'Print Layout',
      mobileViewToggle: 'Mobile View',
      zoomOutLabel: 'Zoom out',
      zoomInLabel: 'Zoom in',
      zoomFitLabel: 'Fit',
      zoom100Label: '100%',
      interiorThemeLabel: 'Interior Theme',
      interiorThemes: {
        plain: 'Classic Plain',
        navy: 'Academic Navy',
        emerald: 'Academic Teal',
        burgundy: 'Academic Burgundy',
      },
      fontDensityLabel: 'Font Density',
      fontDensities: {
        compact: 'Compact',
        normal: 'Normal',
        relaxed: 'Relaxed',
      },
      pageBadge: (pageNumber) => `Page ${pageNumber}`,
      coverPageLabel: 'Cover Page',
      tocPageLabel: 'Table of Contents',
      bodyPageLabel: () => 'Body',
      pageOfLabel: (current, total) => `Page ${current} of ${total}`,
      exportPdfBtn: 'Export PDF',
      exportingPdfBtn: 'Generating PDF...',
      vectorPrintBtn: 'Print / Vector PDF',
      pdfExportSuccess: (fileName) => `PDF downloaded: ${fileName}`,
      pdfExportErrorPrefix: 'PDF export failed:',
      printBgGraphicsHint:
        'Using Print / Vector PDF? Enable "Background graphics" in print settings.',
    },
    aiModal: {
      title: 'Generate AI Prompt',
      subtitle: (reportLangLabel) =>
        `Generates a strict JSON-only prompt targeting ${reportLangLabel} for Gemini or ChatGPT.`,
      closeLabel: 'Close modal',
      topicLabel: 'Report Title / Topic',
      topicPlaceholder: 'e.g. Applications of Machine Learning in Cybersecurity',
      topicSyncedNote: 'Synced with Report Title.',
      includeImagesLabel: 'Include Image Suggestions',
      includeImagesHelp:
        'Keep OFF unless you want optional figure placeholders ("type": "image") in the JSON.',
      includeImagesOffTag: 'OFF (Default)',
      includeImagesOnTag: 'ON',
      outputLabel: 'Ready-to-Copy Prompt',
      outputLanguageTag: (lang) =>
        lang === 'ar' ? 'Arabic Report Prompt' : 'English Report Prompt',
      copyButton: 'Copy Prompt',
      copiedButton: 'Copied!',
      copyFailedMessage: 'Clipboard unavailable — please select and copy manually.',
      enterTopicHint: 'Enter a Report Title above to personalize the prompt.',
      worksWithNote: 'Works with Gemini, ChatGPT, and Claude · Strict JSON only.',
    },
  },
  ar: {
    appName: 'منشئ التقارير الأكاديمية',
    appTagline: 'استوديو تنسيق جامعي متكامل',
    appLanguageLabel: 'لغة التطبيق',
    reportLanguageLabel: 'لغة التقرير',
    reportLanguageOptions: {
      ar: 'تقرير عربي (RTL)',
      en: 'تقرير إنجليزي (LTR)',
    },
    themeToggle: {
      darkMode: 'الوضع الداكن',
      lightMode: 'الوضع الفاتح',
      switchToLight: 'التبديل إلى الوضع الفاتح',
      switchToDark: 'التبديل إلى الوضع الداكن',
    },
    generateAiPromptBtn: 'توليد برومت للذكاء الاصطناعي',
    generateAiPromptShort: 'برومت AI',
    myReportsBtn: 'تقاريري',
    tabs: {
      settings: 'الإعدادات',
      reportInfo: 'معلومات التقرير',
      content: 'المحتوى',
      preview: 'المعاينة',
    },
    statusBar: {
      autoSaved: 'تم الحفظ تلقائياً',
      wordsCount: (count) => `${count} كلمة`,
      pagesCount: (count) => `${count} صفحات A4`,
      missingMetaWarning: 'أضف اسم الطالب / المشرف قبل التصدير',
    },
    library: {
      drawerTitle: 'تقاريري',
      drawerSubtitle: 'التقارير المحفوظة محلياً مع حفظ تلقائي فوري لكل تعديل.',
      newReportBtn: '+ تقرير جديد',
      openLabel: 'فتح',
      duplicateBtn: 'نسخ',
      deleteBtn: 'حذف',
      confirmDeletePrompt: 'حذف هذا التقرير؟',
      confirmYes: 'حذف',
      confirmCancel: 'إلغاء',
      activeBadge: 'نشط',
      untitledReport: 'تقرير بدون عنوان',
      editedLabel: 'آخر تعديل',
      countLabel: (n) => `${n} محفوظ`,
      closeLabel: 'إغلاق القائمة',
    },
    settings: {
      pageTitle: 'إعدادات الجامعة',
      pageSubtitle:
        'اضبط بيانات الجامعة مرة واحدة ليتم استخدامها تلقائياً في جميع التقارير العربية والإنجليزية.',
      panelTitle: 'إعدادات الجامعة',
      panelDescription:
        'البيانات الثابتة للوزارة والجامعة والكلية والقسم باللغتين مع شعار الجامعة.',
      expandPanel: 'توسيع',
      collapsePanel: 'طي',
      savedAutomatically: 'تم الحفظ تلقائياً',
      resetPresets: 'استعادة الافتراضي',
      storageQuotaError:
        'تم تجاوز سعة التخزين المحلي. يرجى اختيار شعار أصغر من 1.5 ميغابايت.',
      fields: {
        ministryAr: 'اسم الوزارة (بالعربية)',
        ministryArPlaceholder: 'مثال: وزارة التعليم العالي والبحث العلمي',
        ministryEn: 'اسم الوزارة (بالإنجليزية)',
        ministryEnPlaceholder:
          'e.g. Ministry of Higher Education and Scientific Research',
        universityAr: 'اسم الجامعة (بالعربية)',
        universityArPlaceholder: 'مثال: جامعة باباكركر الأهلية',
        universityEn: 'اسم الجامعة (بالإنجليزية)',
        universityEnPlaceholder: 'e.g. Baba Gurgur University',
        collegeAr: 'اسم الكلية (بالعربية)',
        collegeArPlaceholder: 'مثال: الكلية التقنية الهندسية',
        collegeEn: 'اسم الكلية (بالإنجليزية)',
        collegeEnPlaceholder: 'e.g. College of Engineering Technologies',
        departmentAr: 'القسم الافتراضي (بالعربية)',
        departmentArPlaceholder: 'مثال: قسم هندسة الأمن السيبراني',
        departmentEn: 'القسم الافتراضي (بالإنجليزية)',
        departmentEnPlaceholder: 'e.g. Department of Cybersecurity',
        logoLabel: 'شعار الجامعة',
        logoDefaultBadge: 'الشعار الافتراضي',
        logoCustomBadge: 'شعار مخصص',
        logoHint:
          'شعار جامعة باباكركر مفعّل افتراضياً ويمكنك تغييره أو إزالته بأي وقت.',
        uploadLogo: 'رفع الشعار',
        changeLogo: 'تغيير الشعار',
        restoreDefaultLogo: 'الافتراضي',
        removeLogo: 'إزالة',
        logoTooLargeError: 'يجب أن يكون حجم الشعار 1.5 ميغابايت أو أقل.',
        logoInvalidTypeError: 'يرجى اختيار صورة صالحة (PNG أو JPG أو SVG أو WebP).',
        defaultLogoActiveText: 'يتم استخدام شعار جامعة باباكركر الأهلية الافتراضي.',
        noLogoSelected: 'الشعار مخفي — يظهر الغلاف بنظافة دون شعار.',
      },
      groupLabels: {
        arabicColumn: 'حقول الترويسة العربية',
        englishColumn: 'حقول الترويسة الإنجليزية',
      },
      collapsedEmptyHint: 'قم بالتوسيع لضبط بيانات الترويسة الجامعية.',
      activeHeaderCardTitle: 'معاينة الترويسة حسب لغة التقرير المختارة',
      activeHeaderCardSubtitle:
        'تعرض الترويسة وفق لغة التقرير المحددة (عربي أو إنجليزي).',
      notSetYet: 'غير محدد',
    },
    reportInfo: {
      pageTitle: 'معلومات التقرير',
      pageSubtitle:
        'أدخل تفاصيل صفحة الغلاف لهذا التقرير. تُحفظ كل التغييرات تلقائياً في تقاريري.',
      loadSampleBtn: 'تعبئة نموّذج تجريبي',
      clearInfo: 'مسح الحقول',
      fields: {
        title: 'عنوان التقرير',
        titlePlaceholder: 'مثال: بنية الثقة الصفرية في الشبكات المؤسسية الحديثة',
        titleSyncedHint: 'يتزامن تلقائياً مع مولّد برومت AI.',
        department: 'القسم',
        departmentPlaceholder: 'مثال: قسم هندسة الأمن السيبراني',
        departmentFromSettingsTag: 'من الإعدادات',
        departmentResetToPreset: 'استعادة الافتراضي',
        courseName: 'المادة الدراسية',
        courseNamePlaceholder: 'مثال: نظم التشغيل',
        studentsLabel: 'اسم الطالب / الطلاب',
        studentPlaceholder: 'مثال: علي حسن محمد',
        studentExtraPlaceholder: 'اسم طالب إضافي',
        addStudentBtn: 'إضافة طالب',
        removeStudentLabel: 'حذف الطالب',
        studentsJoinedPreview: 'الصيغة في الغلاف:',
        instructorName: 'التدريسي / المشرف',
        instructorNamePlaceholder: 'مثال: د. عمر البياتي',
        stageSemester: 'المرحلة / الكورس',
        stageSemesterOptional: 'اختياري',
        stageSemesterPlaceholder: 'مثال: المرحلة الثانية – الكورس الأول',
        submissionDate: 'تاريخ التسليم',
        showDateToggle: 'ظاهر في الغلاف',
        hideDateToggle: 'مخفي في الغلاف',
      },
    },
    content: {
      pageTitle: 'محتوى التقرير',
      pageSubtitle:
        'الصق JSON أو Markdown أو HTML أو ارفع ملفاً، أو حرّر الفقرات والجداول بصرياً بسهولة.',
      aiCardTitle: 'مولّد برومت الذكاء الاصطناعي',
      aiCardDescription:
        'أنشئ برومت JSON صارماً بلغة التقرير المختارة لـ Gemini أو ChatGPT.',
      aiCardAction: 'توليد برومت للذكاء الاصطناعي',
      modeRawTab: 'كود ونص / استيراد',
      modeVisualTab: 'تعديل سريع للفقرات',
      inputHubTitle: 'محرر الإدخال الذكي',
      inputHubSubtitle:
        'يتعرف تلقائياً على JSON و Markdown و HTML وملفات Word (.docx).',
      uploadFileBtn: 'رفع ملف',
      pasteClipboardBtn: 'لصق من الحافظة',
      loadSampleBtn: 'تحميل تقرير تجريبي',
      acceptedFilesHint: 'يدعم .json و .md و .txt و .html و .docx',
      textareaLabel: 'الصق JSON أو Markdown أو نصاً عادياً أو HTML',
      textareaPlaceholder:
        'الصق هنا ناتج JSON من الذكاء الاصطناعي أو Markdown (# عناوين، جداول، أكواد) أو HTML...',
      charCountLabel: (count) => `${count.toLocaleString('en-US')} حرف`,
      codeLtrBadge: 'LTR · وضع الكود',
      clearContentBtn: 'مسح',
      viewPreviewBtn: 'فتح المعاينة',
      formatLabels: {
        sample: 'نموذج الأمن السيبراني',
        json: 'JSON (كشف تلقائي)',
        markdown: 'Markdown / نص ذكاء اصطناعي',
        html: 'HTML (DOMParser)',
        docx: 'ملف Word (.docx)',
        txt: 'نص عادي (.txt)',
      },
      statsSummary: (headings, blocks, refs) =>
        `${headings} عناوين · ${blocks} فقرات وعناصر · ${refs} مصادر`,
      fileLoadedBanner: (fileName) => `تم استيراد "${fileName}" بنجاح.`,
      clipboardPastedBanner: (charCount) =>
        `تم لصق ${charCount.toLocaleString('en-US')} حرف مباشرة من الحافظة.`,
      sampleLoadedBanner: 'تم تحميل تقرير الأمن السيبراني التجريبي بنجاح.',
      errors: {
        invalidJsonTitle: 'يوجد خطأ في صيغة JSON',
        invalidJsonHint:
          'تحقق من الفواصل وعلامات التنصيص أو الصق نص Markdown عادياً.',
        truncatedJsonTitle: 'يبدو أن نص JSON مقطوع أو غير مكتمل',
        truncatedJsonHint:
          'قد تكون لوحة مفاتيح الهاتف قامت بقص النص الطويل أثناء اللصق. استخدم زر "لصق من الحافظة" أعلاه (يقرأ النص بالكامل دون قيود) أو احفظه وارفعه كملف .json أو .txt.',
        clipboardEmpty: 'الحافظة فارغة حالياً.',
        clipboardDenied:
          'تعذر الوصول التلقائي للحافظة من المتصفح. الصق النص يدوياً أو ارفع ملف .json أو .txt.',
        emptyContent: 'لم يتم العثور على أقسام منظمة بعد.',
        unsupportedFile:
          'صيغة الملف غير مدعومة. ارفع .json أو .md أو .txt أو .html أو .docx.',
        docxFailed: 'تعذر قراءة ملف Word (.docx).',
        imageTooLarge: 'يجب ألا يتجاوز حجم الصورة 4 ميغابايت.',
        imageInvalidType: 'يرجى اختيار صورة صالحة (PNG أو JPG أو WebP أو GIF).',
      },
      imageSlots: {
        sectionTitle: 'خانات الصور الاختيارية',
        sectionSubtitle:
          'ارفق صوراً أدناه أو اترك أي خانة فارغة لتُحذف بهدوء من المعاينة والتصدير.',
        optionalBadge: 'اختياري',
        uploadPhotoBtn: 'رفع صورة',
        changePhotoBtn: 'تغيير الصورة',
        removePhotoBtn: 'إزالة الصورة',
        deleteSlotBtn: 'حذف الخانة',
        skippedNote: 'متروكة فارغة — لن تظهر في المعاينة أو التصدير',
        uploadedBadge: 'مرفقة',
      },
      manualImage: {
        triggerBtn: '+ إدراج صورة بعد قسم',
        panelTitle: 'إرفاق صورة يدوياً بعد أي قسم',
        afterSectionLabel: 'إدراج بعد القسم',
        captionLabel: 'عنوان الشكل',
        captionPlaceholder: 'مثال: مخطط بنية الثقة الصفرية',
        choosePhotoLabel: 'اختر ملف الصورة',
        insertBtn: 'إدراج الصورة',
        cancelBtn: 'إلغاء',
        sectionStartOption: 'في بداية التقرير',
        noFileSelectedError: 'يرجى اختيار صورة أولاً.',
      },
      visualEditor: {
        title: 'المحرر البصري السريع',
        subtitle:
          'عدّل العناوين والفقرات والقوائم والجداول والأكواد والمصادر مباشرةً دون لمس JSON.',
        emptyState: 'لا توجد عناصر بعد. أضف عنصراً أدناه أو حمّل التقرير التجريبي.',
        moveUp: 'تحريك للأعلى',
        moveDown: 'تحريك للأسفل',
        deleteBlock: 'حذف العنصر',
        addBlockLabel: 'إضافة عنصر',
        calloutToggle: 'صندوق ملاحظة',
        addItemBtn: '+ إضافة نقطة',
        addRowBtn: '+ إضافة صف',
        addColBtn: '+ عمود',
        removeColBtn: '− عمود',
        codeLanguageLabel: 'لغة الكود',
        imageCaptionLabel: 'وصف الشكل',
        referencesCardTitle: 'المصادر والمراجع',
        addReferenceBtn: '+ إضافة مصدر',
        referencePlaceholder: 'مثال: اسم المؤلف (2024). عنوان المرجع.',
        blockTypes: {
          h1: 'عنوان H1',
          h2: 'عنوان H2',
          paragraph: 'فقرة',
          list: 'قائمة',
          table: 'جدول',
          code: 'كود',
          image: 'صورة',
        },
      },
    },
    preview: {
      pageTitle: 'المعاينة والتصدير',
      pageSubtitle:
        'عاين صفحات A4 بتخطيط الطباعة، وخصص لون الصفحات وكثافة الخط قبل تصدير PDF أو Word.',
      printLayoutToggle: 'تخطيط الطباعة',
      mobileViewToggle: 'عرض الهاتف',
      zoomOutLabel: 'تصغير',
      zoomInLabel: 'تكبير',
      zoomFitLabel: 'ملاءمة',
      zoom100Label: '100%',
      interiorThemeLabel: 'لون الصفحات',
      interiorThemes: {
        plain: 'سادة كلاسيكي',
        navy: 'كحلي أكاديمي',
        emerald: 'أخضر بترولي أكاديمي',
        burgundy: 'عنابي أكاديمي',
      },
      fontDensityLabel: 'كثافة الخط',
      fontDensities: {
        compact: 'مضغوط',
        normal: 'عادي',
        relaxed: 'واسع',
      },
      pageBadge: (pageNumber) => `صفحة ${pageNumber}`,
      coverPageLabel: 'الغلاف',
      tocPageLabel: 'الفهرس',
      bodyPageLabel: () => 'المتن',
      pageOfLabel: (current, total) => `صفحة ${current} من ${total}`,
      exportPdfBtn: 'تصدير PDF',
      exportingPdfBtn: 'جاري إنشاء ملف PDF...',
      vectorPrintBtn: 'طباعة / PDF متجه',
      pdfExportSuccess: (fileName) => `تم تحميل ملف PDF: ${fileName}`,
      pdfExportErrorPrefix: 'فشل إنشاء ملف PDF:',
      printBgGraphicsHint:
        'عند استخدام "طباعة / PDF متجه": فعّل "رسومات الخلفية / Background graphics".',
    },
    aiModal: {
      title: 'توليد برومت للذكاء الاصطناعي',
      subtitle: (reportLangLabel) =>
        `يُولّد برومت JSON صارماً لـ ${reportLangLabel} متوافق مع Gemini و ChatGPT.`,
      closeLabel: 'إغلاق النافذة',
      topicLabel: 'عنوان التقرير',
      topicPlaceholder: 'مثال: تطبيقات الذكاء الاصطناعي في الأمن السيبراني',
      topicSyncedNote: 'متزامن مع عنوان التقرير.',
      includeImagesLabel: 'تضمين اقتراحات للصور',
      includeImagesHelp:
        'اتركه متوقفاً إلا إذا رغبت في خانات صور اختيارية داخل ملف JSON.',
      includeImagesOffTag: 'متوقف (افتراضي)',
      includeImagesOnTag: 'مفعّل',
      outputLabel: 'البرومت الجاهز للنسخ',
      outputLanguageTag: (lang) =>
        lang === 'ar' ? 'برومت لتقرير عربي' : 'برومت لتقرير إنجليزي',
      copyButton: 'نسخ البرومت',
      copiedButton: 'تم النسخ!',
      copyFailedMessage: 'تعذر النسخ التلقائي — يرجى تحديد النص ونسخه يدوياً.',
      enterTopicHint: 'أدخل عنوان التقرير أعلاه لتخصيص البرومت.',
      worksWithNote: 'متوافق مع Gemini و ChatGPT و Claude · يُعيد JSON فقط.',
    },
  },
  ku: {
    appName: 'دروستکەری ڕاپۆرتی ئەکادیمی',
    appTagline: 'ستۆدیۆی ڕێکخستنی ڕاپۆرتی زانکۆ',
    appLanguageLabel: 'زمانی بەرنامە',
    reportLanguageLabel: 'زمانی ڕاپۆرت',
    reportLanguageOptions: {
      ar: 'ڕاپۆرتی عەرەبی (RTL)',
      en: 'ڕاپۆرتی ئینگلیزی (LTR)',
    },
    themeToggle: {
      darkMode: 'دۆخی تاریک',
      lightMode: 'دۆخی ڕووناک',
      switchToLight: 'گۆڕین بۆ دۆخی ڕووناک',
      switchToDark: 'گۆڕین بۆ دۆخی تاریک',
    },
    generateAiPromptBtn: 'دروستکردنی پرۆمبتی AI',
    generateAiPromptShort: 'پرۆمبتی AI',
    myReportsBtn: 'ڕاپۆرتەکانم',
    tabs: {
      settings: 'ڕێکخستنەکان',
      reportInfo: 'زانیاری ڕاپۆرت',
      content: 'ناوەڕۆک',
      preview: 'پێشبینین',
    },
    statusBar: {
      autoSaved: 'خۆکارانە پاشەکەوت کرا',
      wordsCount: (count) => `${count} وشە`,
      pagesCount: (count) => `${count} پەڕەی A4`,
      missingMetaWarning: 'ناوی خوێندکار یان سەرپەرشتیار زیاد بکە پێش داگرتن',
    },
    library: {
      drawerTitle: 'ڕاپۆرتەکانم',
      drawerSubtitle: 'هەموو ڕاپۆرتە پاشەکەوتکراوەکانت بە شێوەی خۆکار نوێ دەبنەوە.',
      newReportBtn: '+ ڕاپۆرتی نوێ',
      openLabel: 'کردنەوە',
      duplicateBtn: 'لەبەرگرتنەوە',
      deleteBtn: 'سڕینەوە',
      confirmDeletePrompt: 'ئەم ڕاپۆرتە بسڕدرێتەوە؟',
      confirmYes: 'سڕینەوە',
      confirmCancel: 'پاشگەزبوونەوە',
      activeBadge: 'چالاک',
      untitledReport: 'ڕاپۆرتی بێ ناونیشان',
      editedLabel: 'دوا دەستکاری',
      countLabel: (n) => `${n} پاشەکەوتکراو`,
      closeLabel: 'داخستن',
    },
    settings: {
      pageTitle: 'ڕێکخستنەکانی زانکۆ',
      pageSubtitle:
        'زانیارییەکانی زانکۆ تەنها یەکجار دابنێ و بە خۆکاری لە هەموو ڕاپۆرتەکاندا بەکاردێت.',
      panelTitle: 'ڕێکخستنەکانی زانکۆ',
      panelDescription:
        'زانیاری وەزارەت و زانکۆ و کۆلێژ و بەش بە عەرەبی و ئینگلیزی لەگەڵ لۆگۆی زانکۆ.',
      expandPanel: 'کردنەوە',
      collapsePanel: 'نووشتاندنەوە',
      savedAutomatically: 'خۆکارانە پاشەکەوت کرا',
      resetPresets: 'گەڕاندنەوەی بنەڕەتی',
      storageQuotaError:
        'بۆشایی هەڵگرتنی وێبگەڕ پڕ بووە. تکایە لۆگۆیەکی بچووکتر هەڵبژێرە (کەمتر لە 1.5 MB).',
      fields: {
        ministryAr: 'ناوی وەزارەت (عەرەبی)',
        ministryArPlaceholder: 'مثال: وزارة التعليم العالي والبحث العلمي',
        ministryEn: 'ناوی وەزارەت (ئینگلیزی)',
        ministryEnPlaceholder:
          'e.g. Ministry of Higher Education and Scientific Research',
        universityAr: 'ناوی زانکۆ (عەرەبی)',
        universityArPlaceholder: 'مثال: جامعة باباكركر الأهلية',
        universityEn: 'ناوی زانکۆ (ئینگلیزی)',
        universityEnPlaceholder: 'e.g. Baba Gurgur University',
        collegeAr: 'ناوی کۆلێژ (عەرەبی)',
        collegeArPlaceholder: 'مثال: الكلية التقنية الهندسية',
        collegeEn: 'ناوی کۆلێژ (ئینگلیزی)',
        collegeEnPlaceholder: 'e.g. College of Engineering Technologies',
        departmentAr: 'ناوی بەش (عەرەبی)',
        departmentArPlaceholder: 'مثال: قسم هندسة الأمن السيبراني',
        departmentEn: 'ناوی بەش (ئینگلیزی)',
        departmentEnPlaceholder: 'e.g. Department of Cybersecurity',
        logoLabel: 'لۆگۆی زانکۆ',
        logoDefaultBadge: 'لۆگۆی بنەڕەتی',
        logoCustomBadge: 'لۆگۆی تایبەت',
        logoHint:
          'لۆگۆی فەرمی زانکۆی باباگوڕگوڕ بە بنەڕەتی چالاکە و دەتوانیت بیگۆڕیت یان لایببەیت.',
        uploadLogo: 'بارکردنی لۆگۆ',
        changeLogo: 'گۆڕینی لۆگۆ',
        restoreDefaultLogo: 'لۆگۆی بنەڕەتی',
        removeLogo: 'لابردن',
        logoTooLargeError: 'قەبارەی لۆگۆ دەبێت 1.5 MB یان کەمتر بێت.',
        logoInvalidTypeError: 'تکایە وێنەیەکی دروست هەڵبژێرە (PNG, JPG, SVG, WebP).',
        defaultLogoActiveText: 'لۆگۆی بنەڕەتی زانکۆی باباگوڕگوڕ چالاکە.',
        noLogoSelected: 'لۆگۆ شاردراوەتەوە — بەرگی ڕاپۆرت بە پاکی دەردەکەوێت.',
      },
      groupLabels: {
        arabicColumn: 'خانەکانی سەردێڕی عەرەبی',
        englishColumn: 'خانەکانی سەردێڕی ئینگلیزی',
      },
      collapsedEmptyHint: 'بۆ ڕێکخستنی زانیاری زانکۆ پانێڵەکە بکەرەوە.',
      activeHeaderCardTitle: 'پێشبینینی سەردێڕ بەپێی زمانی ڕاپۆرت',
      activeHeaderCardSubtitle:
        'بەپێی زمانی ڕاپۆرتی هەڵبژێردراو (عەرەبی یان ئینگلیزی) دەگۆڕێت.',
      notSetYet: 'دیاری نەکراوە',
    },
    reportInfo: {
      pageTitle: 'زانیاری ڕاپۆرت',
      pageSubtitle:
        'زانیارییەکانی بەرگی ئەم ڕاپۆرتە پڕ بکەرەوە. هەموو گۆڕانکارییەکان خۆکارانە پاشەکەوت دەبن.',
      loadSampleBtn: 'تاقیکردنەوەی نموونە',
      clearInfo: 'پاککردنەوە',
      fields: {
        title: 'ناونیشانی ڕاپۆرت',
        titlePlaceholder: 'بۆ نموونە: Zero-Trust Architecture in Enterprise Networks',
        titleSyncedHint: 'بە خۆکاری لەگەڵ پرۆمبتی AI هاودەم دەبێت.',
        department: 'بەش',
        departmentPlaceholder: 'بۆ نموونە: Department of Cybersecurity',
        departmentFromSettingsTag: 'لە ڕێکخستنەکانەوە',
        departmentResetToPreset: 'گەڕاندنەوەی بنەڕەتی',
        courseName: 'وانە',
        courseNamePlaceholder: 'بۆ نموونە: Operating Systems',
        studentsLabel: 'ناوی خوێندکار',
        studentPlaceholder: 'بۆ نموونە: عەلی حەسەن محەممەد',
        studentExtraPlaceholder: 'ناوی خوێندکاری دیکە',
        addStudentBtn: 'زیادکردنی خوێندکار',
        removeStudentLabel: 'سڕینەوەی خوێندکار',
        studentsJoinedPreview: 'شێوازی بەرگ:',
        instructorName: 'مامۆستای سەرپەرشتیار',
        instructorNamePlaceholder: 'بۆ نموونە: د. عومەر بەیاتی',
        stageSemester: 'قۆناغ / وەرز',
        stageSemesterOptional: 'ئارەزوومەندانە',
        stageSemesterPlaceholder: 'بۆ نموونە: قۆناغی دووەم – وەرزی یەکەم',
        submissionDate: 'بەرواری ڕادەستکردن',
        showDateToggle: 'لە بەرگدا دەردەکەوێت',
        hideDateToggle: 'لە بەرگدا شاردراوەتەوە',
      },
    },
    content: {
      pageTitle: 'ناوەڕۆک',
      pageSubtitle:
        'JSON یان Markdown یان HTML دابنێ، فایل باربکە، یان بە دەستکاری خێرا بڕگەکان بگۆڕە.',
      aiCardTitle: 'دروستکردنی پرۆمبتی AI',
      aiCardDescription:
        'پرۆمبتی JSONی ورد بە زمانی ڕاپۆرتی هەڵبژێردراو بۆ Gemini یان ChatGPT دروست بکە.',
      aiCardAction: 'دروستکردنی پرۆمبتی AI',
      modeRawTab: 'کۆد و دەق',
      modeVisualTab: 'دەستکاری خێرا',
      inputHubTitle: 'دەستکاریکەری زیرەکی ناوەڕۆک',
      inputHubSubtitle:
        'بە خۆکاری JSON و Markdown و HTML و فایلی Word (.docx) دەناسێتەوە.',
      uploadFileBtn: 'بارکردنی فایل',
      pasteClipboardBtn: 'پەیستکردن',
      loadSampleBtn: 'تاقیکردنەوەی نموونە',
      acceptedFilesHint: 'پشتگیری .json، .md، .txt، .html، .docx دەکات',
      textareaLabel: 'دەقی ڕاپۆرت دابنێ (JSON، Markdown، HTML، یان دەقی سادە)',
      textareaPlaceholder:
        'دەقی JSONی AI یان Markdown (# سەردێڕ، خشتە، کۆد) یان HTML لێرە دابنێ...',
      charCountLabel: (count) => `${count.toLocaleString('en-US')} پیت`,
      codeLtrBadge: 'LTR · شێوازی کۆد',
      clearContentBtn: 'پاککردنەوە',
      viewPreviewBtn: 'کردنەوەی پێشبینین',
      formatLabels: {
        sample: 'نموونەی ئاسایشی سایبەری',
        json: 'JSON (خۆکارانە)',
        markdown: 'Markdown / دەقی AI',
        html: 'HTML (DOMParser)',
        docx: 'فایلی Word (.docx)',
        txt: 'دەقی سادە (.txt)',
      },
      statsSummary: (headings, blocks, refs) =>
        `${headings} سەردێڕ · ${blocks} بڕگە · ${refs} سەرچاوە`,
      fileLoadedBanner: (fileName) => `فایلی "${fileName}" بە سەرکەوتوویی بارکرا.`,
      clipboardPastedBanner: (charCount) =>
        `${charCount.toLocaleString('en-US')} پیت ڕاستەوخۆ لە کلیپبۆردەوە پەیست کرا.`,
      sampleLoadedBanner: 'نموونەی ڕاپۆرتی ئاسایشی سایبەری بە سەرکەوتوویی بارکرا.',
      errors: {
        invalidJsonTitle: 'هەڵە لە شێوازی JSON دۆزرایەوە',
        invalidJsonHint:
          'دڵنیابە لە کۆما و نیشانەکانی گوتە یان دەقی Markdownی سادە دابنێ.',
        truncatedJsonTitle: 'وا دیارە دەقی JSON بڕاوە یان ناتەواوە',
        truncatedJsonHint:
          'لەوانەیە کیبۆردی مۆبایلەکەت دەقە درێژەکەی بڕیبێت. دوگمەی "پەیستکردن" لە سەرەوە بەکاربهێنە یان وەک فایلی .json یان .txt باری بکە.',
        clipboardEmpty: 'کلیپبۆرد لە ئێستادا بەتاڵە.',
        clipboardDenied:
          'وێبگەڕ ڕێگەی بە خوێندنەوەی کلیپبۆرد نەدا. بەدەست دایبنێ یان وەک فایلی .json / .txt باری بکە.',
        emptyContent: 'هیچ بڕگەیەکی ڕێکخراو نەدۆزرایەوە.',
        unsupportedFile:
          'جۆری فایل پشتگیری ناکرێت. فایلی .json، .md، .txt، .html یان .docx باربکە.',
        docxFailed: 'نەتوانرا ئەم فایلی Word (.docx) بخوێندرێتەوە.',
        imageTooLarge: 'قەبارەی وێنە دەبێت 4 MB یان کەمتر بێت.',
        imageInvalidType: 'تکایە وێنەیەکی دروست هەڵبژێرە (PNG, JPG, WebP, GIF).',
      },
      imageSlots: {
        sectionTitle: 'خانەکانی وێنەی ئارەزوومەندانە',
        sectionSubtitle:
          'وێنە باربکە یان بە بەتاڵی بەجێی بهێڵە — وێنە بەتاڵەکان بەبێ هەڵە لادەبرێن.',
        optionalBadge: 'ئارەزوومەندانە',
        uploadPhotoBtn: 'بارکردنی وێنە',
        changePhotoBtn: 'گۆڕینی وێنە',
        removePhotoBtn: 'لابردنی وێنە',
        deleteSlotBtn: 'سڕینەوە',
        skippedNote: 'بەتاڵە — لە پێشبینین و داگرتندا دەرناکەوێت',
        uploadedBadge: 'بارکراوە',
      },
      manualImage: {
        triggerBtn: '+ زیادکردنی وێنە لەدوای بڕگە',
        panelTitle: 'زیادکردنی وێنە لەدوای هەر بڕگەیەک',
        afterSectionLabel: 'زیادکردن لەدوای بڕگە',
        captionLabel: 'ناونیشانی وێنە',
        captionPlaceholder: 'بۆ نموونە: هێڵکاری تۆڕی Zero-Trust',
        choosePhotoLabel: 'هەڵبژاردنی وێنە',
        insertBtn: 'زیادکردن',
        cancelBtn: 'پاشگەزبوونەوە',
        sectionStartOption: 'لە سەرەتای ڕاپۆرتدا',
        noFileSelectedError: 'تکایە سەرەتا وێنەیەک هەڵبژێرە.',
      },
      visualEditor: {
        title: 'دەستکاری خێرا',
        subtitle:
          'سەردێڕ و بڕگە و لیست و خشتە و کۆد و سەرچاوەکان ڕاستەوخۆ دەستکاری بکە بەبێ JSON.',
        emptyState: 'هیچ بڕگەیەک نییە. بڕگەیەک زیاد بکە یان نموونە باربکە.',
        moveUp: 'بردنە سەرەوە',
        moveDown: 'بردنە خوارەوە',
        deleteBlock: 'سڕینەوە',
        addBlockLabel: 'زیادکردنی بڕگە',
        calloutToggle: 'سندووقی تێبینی',
        addItemBtn: '+ زیادکردنی خاڵ',
        addRowBtn: '+ زیادکردنی ڕیز',
        addColBtn: '+ ستوون',
        removeColBtn: '− ستوون',
        codeLanguageLabel: 'زمانی کۆد',
        imageCaptionLabel: 'ناونیشانی وێنە',
        referencesCardTitle: 'سەرچاوەکان',
        addReferenceBtn: '+ زیادکردنی سەرچاوە',
        referencePlaceholder: 'بۆ نموونە: ناوی نووسەر (2024). ناونیشانی سەرچاوە.',
        blockTypes: {
          h1: 'سەردێڕ H1',
          h2: 'سەردێڕ H2',
          paragraph: 'بڕگە',
          list: 'لیست',
          table: 'خشتە',
          code: 'کۆد',
          image: 'وێنە',
        },
      },
    },
    preview: {
      pageTitle: 'پێشبینین',
      pageSubtitle:
        'پەڕەکانی A4 بە شێوازی چاپکردن بپشکنە، ڕەنگ و قەبارەی فۆنت ڕێکبخە و PDF یان Word دابگرە.',
      printLayoutToggle: 'شێوازی چاپکردن',
      mobileViewToggle: 'شێوازی مۆبایل',
      zoomOutLabel: 'بچووککردنەوە',
      zoomInLabel: 'گەورەکردن',
      zoomFitLabel: 'گونجاندن',
      zoom100Label: '100%',
      interiorThemeLabel: 'ڕەنگی پەڕەکان',
      interiorThemes: {
        plain: 'سادە (بنەڕەتی)',
        navy: 'شینی ئەکادیمی',
        emerald: 'سەوزی تۆخ',
        burgundy: 'سووری تۆخ',
      },
      fontDensityLabel: 'قەبارەی فۆنت',
      fontDensities: {
        compact: 'توند',
        normal: 'ئاسایی',
        relaxed: 'فراوان',
      },
      pageBadge: (pageNumber) => `پەڕە ${pageNumber}`,
      coverPageLabel: 'بەرگ',
      tocPageLabel: 'پێڕست',
      bodyPageLabel: () => 'ناوەڕۆک',
      pageOfLabel: (current, total) => `پەڕە ${current} لە ${total}`,
      exportPdfBtn: 'داگرتنی PDF',
      exportingPdfBtn: 'دروستکردنی PDF...',
      vectorPrintBtn: 'چاپکردن / Vector PDF',
      pdfExportSuccess: (fileName) => `فایلی PDF داگیرا: ${fileName}`,
      pdfExportErrorPrefix: 'هەڵە لە دروستکردنی PDF:',
      printBgGraphicsHint:
        'بۆ چاپکردن / Vector PDF: بژاردەی Background graphics چالاک بکە.',
    },
    aiModal: {
      title: 'دروستکردنی پرۆمبتی AI',
      subtitle: (reportLangLabel) =>
        `پرۆمبتی JSONی ورد بۆ ${reportLangLabel} دروست دەکات بۆ Gemini و ChatGPT.`,
      closeLabel: 'داخستن',
      topicLabel: 'ناونیشانی ڕاپۆرت',
      topicPlaceholder: 'بۆ نموونە: بەکارهێنانی زیرەکی دەستکرد لە ئاسایشی سایبەریدا',
      topicSyncedNote: 'لەگەڵ ناونیشانی ڕاپۆرت هاودەمە.',
      includeImagesLabel: 'پێشنیاری وێنە زیاد بکرێت',
      includeImagesHelp:
        'بە کوژاوەیی بیهێڵەرەوە مەگەر بتەوێت خانەی وێنەی ئارەزوومەندانە لە JSON هەبێت.',
      includeImagesOffTag: 'کوژاوە (بنەڕەتی)',
      includeImagesOnTag: 'چالاک',
      outputLabel: 'پرۆمبتی ئامادە بۆ کۆپیکردن',
      outputLanguageTag: (lang) =>
        lang === 'ar' ? 'پرۆمبتی ڕاپۆرتی عەرەبی' : 'پرۆمبتی ڕاپۆرتی ئینگلیزی',
      copyButton: 'کۆپیکردنی پرۆمبت',
      copiedButton: 'کۆپی کرا!',
      copyFailedMessage: 'کۆپیکردنی خۆکار سەرکەوتوو نەبوو — تکایە بەدەست کۆپی بکە.',
      enterTopicHint: 'ناونیشانی ڕاپۆرت لە سەرەوە بنووسە بۆ تایبەتکردنی پرۆمبت.',
      worksWithNote: 'لەگەڵ Gemini و ChatGPT و Claude کاردەکات · تەنها JSON دەگەڕێنێتەوە.',
    },
  },
}
