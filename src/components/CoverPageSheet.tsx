import type { ReportDictionary } from '../i18n/dictionary'
import type { ReportLanguage } from '../types/report'

interface CoverPageSheetProps {
  language: ReportLanguage
  ministry: string
  university: string
  college: string
  department: string
  course: string
  logoSrc: string | null
  reportTitle: string
  studentsFormatted: string
  studentCount: number
  instructor: string
  stageSemester: string
  submissionDate: string
  showSubmissionDate: boolean
  rt: ReportDictionary
}

export function CoverPageSheet({
  language,
  ministry,
  university,
  college,
  department,
  course,
  logoSrc,
  reportTitle,
  studentsFormatted,
  studentCount,
  instructor,
  stageSemester,
  submissionDate,
  showSubmissionDate,
  rt,
}: CoverPageSheetProps) {
  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const coverFontClass = language === 'ar' ? 'font-cover-ar' : 'font-cover-en'

  const preparedByLabel =
    language === 'ar' && studentCount > 1
      ? rt.coverPreparedByPlural
      : rt.coverPreparedBySingular

  const trimmedCourse = course.trim()
  const trimmedInstructor = instructor.trim()
  const trimmedStage = stageSemester.trim()
  const trimmedDate = submissionDate.trim()

  return (
    <article
      id="cover-page-sheet"
      dir={dir}
      lang={language}
      className={`a4-page cover-page ${coverFontClass}`}
    >
      {/* Zone 1: Top Header Row */}
      <div className="cover-header-row">
        <div className="cover-header-lines">
          {ministry && <div>{ministry}</div>}
          {university && <div>{university}</div>}
          {college && <div>{college}</div>}
          {department && <div>{department}</div>}
          {trimmedCourse && (
            <div>
              {rt.coverCoursePrefix}: <bdi>{trimmedCourse}</bdi>
            </div>
          )}
        </div>

        {logoSrc && (
          <img
            id="cover-university-logo"
            src={logoSrc}
            alt={university || rt.logoAltFallback}
            className="cover-header-logo"
          />
        )}
      </div>

      {/* Zone 2: Center Title Block */}
      <div className="cover-title-block">
        <div className="cover-title-text">{reportTitle}</div>
      </div>

      {/* Zone 3: Bottom Metadata Block */}
      <div className="cover-metadata-block">
        {studentsFormatted && (
          <div>
            {preparedByLabel}: <bdi>{studentsFormatted}</bdi>
          </div>
        )}
        {trimmedInstructor && (
          <div>
            {rt.coverInstructorPrefix}: <bdi>{trimmedInstructor}</bdi>
          </div>
        )}
        {trimmedStage && (
          <div>
            {rt.coverStagePrefix}: <bdi>{trimmedStage}</bdi>
          </div>
        )}
        {showSubmissionDate && trimmedDate && (
          <div>
            {rt.coverDatePrefix}: <bdi>{trimmedDate}</bdi>
          </div>
        )}
      </div>
    </article>
  )
}
