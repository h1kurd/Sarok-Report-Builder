# Sarok Report Builder (Academic Report Builder)

A mobile-first, responsive university report formatting studio built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Key Features

- **Decoupled Languages**:
  - **App Interface Language (`uiLang`)**: Arabic (`العربية`, RTL), Sorani Kurdish (`کوردی`, RTL with `Noto Sans Arabic`), and English (`English`, LTR).
  - **Report Formatting Language (`reportLang`)**: Independent toggle between Arabic Report (RTL, `Amiri` / `Cairo`) and English Report (LTR, `Times New Roman` / `Inter`).
- **Dual Theme System**: Obsidian Dark (default) and Snow Light UI themes, with 100% isolated pure-white A4 printable paper sheets.
- **University Settings Presets**: Auto-saved bilingual Ministry, University, College, Default Department, and University Shield Logo (`localStorage`).
- **My Reports Library**: Save, switch, duplicate, and delete multiple local reports automatically.
- **Universal Content Input Hub & Visual Quick Editor**:
  - Auto-detects JSON (including fenced ```` ```json ````), Markdown, raw HTML, `.txt`, and `.docx` uploads.
  - Supports 100,000+ character reports with a dedicated **Paste from Clipboard** button, live character counter, truncated-JSON detector, and automatic LTR monospace mode for code.
  - **Visual Quick Edit** mode for inline editing and reordering headings, paragraphs, callouts, lists, tables, code blocks, optional figures, and references.
- **AI Content Prompt Generator**: Generates strict schema prompts requesting downloadable `.json` files in the active report language.
- **Google Docs–Style Print Layout & APA/IEEE Interior Typography**:
  - Exact minimalist classic black-and-white A4 Cover Page (Page 1), Automatic Table of Contents (Page 2), and paginated APA/IEEE body pages (Page 3+).
  - Responsive Fit-to-Screen scaling, Zoom (`-`, `Fit`, `+`, `100%`), Mobile View, 4 Interior Color Themes (Classic Plain default), and 3-step Font Density (`Compact`, `Normal`, `Relaxed`).
- **Dual PDF Export**: Direct `jsPDF` + `html2canvas` `.pdf` download (`{ReportTitle}_{StudentName}.pdf`) plus standalone **Print / Vector PDF**.

## Getting Started

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Deploy the generated `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, etc.).
