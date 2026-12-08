import type { AuditProject } from '../types/audit';

export const INITIAL_INAMIGOS_PROJECT: AuditProject = {
  reportTitle: 'InAmigos Foundation — Website Improvement Analysis',
  organizationName: 'InAmigos Foundation',
  websiteUrl: 'https://inamigosfoundation.org.in',
  analystName: 'UX Audit Intern',
  analystRole: 'Task 2 · Website Analysis & UX Research',
  deadlineIso: '2026-12-09T19:00:00+05:30',
  executiveSummary:
    'This UX and content audit evaluates four high-traffic sections of the InAmigos Foundation website (Homepage Hero, Causes & Our Story, Footer & Newsletter, and the Donation Flow) captured on desktop (1440 x 900). While the site communicates warm community purpose and clear Section 8 / 80G credentials, 15 targeted improvements across navigation discoverability, visual authenticity, copy consistency, CMS hygiene, and donor conversion clarity can significantly strengthen trust and increase volunteer and donation completions.',
  pages: [
    {
      id: 'page-hero',
      name: 'Homepage Hero & Navigation',
      url: 'https://inamigosfoundation.org.in/',
      viewport: '1440 x 900',
      capturedAt: '8 Dec 2026',
      imageSrc: '/src/assets/captures/inamigos-hero.png',
      notes:
        'Primary landing fold containing brand mark, top navigation dropdowns, hero slideshow for Project Bachpanshala, and key foundation stats strip.',
    },
    {
      id: 'page-causes',
      name: 'Causes Grid & Our Story',
      url: 'https://inamigosfoundation.org.in/#our-work',
      viewport: '1440 x 900',
      capturedAt: '8 Dec 2026',
      imageSrc: '/src/assets/captures/inamigos-causes.png',
      notes:
        'Programme cards (Udaan, Prakriti, Vikas) and the Our Story founder section highlighting Bilaspur origins and pan-India reach.',
    },
    {
      id: 'page-footer',
      name: 'Newsletter & Global Footer',
      url: 'https://inamigosfoundation.org.in/#footer',
      viewport: '1440 x 900',
      capturedAt: '8 Dec 2026',
      imageSrc: '/src/assets/captures/inamigos-footer.png',
      notes:
        'Email subscription strip, organization contact block, credentials list (80G, 12A, CSR-1, ISO 9001:2015), and social links.',
    },
    {
      id: 'page-donate',
      name: 'Donation Flow (/donate)',
      url: 'https://inamigosfoundation.org.in/donate',
      viewport: '1440 x 900',
      capturedAt: '8 Dec 2026',
      imageSrc: '/src/assets/captures/inamigos-donate.png',
      notes:
        'Primary donor conversion form with programme designation dropdown, frequency switch, preset rupee amounts, and donor details.',
    },
  ],
  annotations: [
    // Page 1: Hero & Nav
    {
      id: 'ann-hero-1',
      pageId: 'page-hero',
      title: 'Five dropdown menus hide high-intent pages',
      category: 'Layout',
      severity: 'Medium',
      issue:
        'Five of the six top navigation links (About Us, Our Work, Get Involved, Resource Centre, Contact Us) require dropdown interaction, hiding key student and donor destinations such as Internships and Volunteer behind extra clicks.',
      recommendation:
        'Flatten the top bar to direct links for core journeys (Causes, Internships, Volunteer, About, Contact) and reserve at most one dropdown for secondary resources.',
      impact: 'Reduces navigation friction for prospective interns and volunteers.',
      box: { x: 28, y: 2, w: 46, h: 8.5 },
    },
    {
      id: 'ann-hero-2',
      pageId: 'page-hero',
      title: 'Low-resolution upscaled hero photograph',
      category: 'Design',
      severity: 'High',
      issue:
        'The full-bleed Bachpanshala banner stretches a soft-focus portrait across 1440px, introducing visible blur and competing visually behind the white headline.',
      recommendation:
        'Replace hero slides with crisp high-resolution landscape field photography (minimum 1920px wide) paired with a darker directional left scrim for consistent text contrast.',
      impact: 'Elevates first-impression credibility and headline legibility.',
      box: { x: 32, y: 14, w: 58, h: 52 },
    },
    {
      id: 'ann-hero-3',
      pageId: 'page-hero',
      title: 'Slideshow controls overlap the subject',
      category: 'UX',
      severity: 'Low',
      issue:
        'The centered 1 / 5 slideshow capsule sits directly across the lower edge of the child portrait instead of aligning with the page content grid.',
      recommendation:
        'Anchor pagination controls to the bottom-left edge aligned with the headline column or move slide indicators beneath the banner.',
      impact: 'Keeps photography unobstructed and improves grid alignment.',
      box: { x: 43, y: 59, w: 13.5, h: 7.5 },
    },
    {
      id: 'ann-hero-4',
      pageId: 'page-hero',
      title: 'Mismatched programme count & redundant label',
      category: 'Content',
      severity: 'High',
      issue:
        'The overview strip displays "7" with the sub-label "7 programmes, one purpose" (repeating the digit 7), while the Our Work section directly below displays only 6 causes (Sewa, BachpanShala, Jeev, Udaan, Prakriti, Vikas).',
      recommendation:
        'Reconcile the exact number of active programmes across the overview strip and cause grid, and rewrite the sub-label to "Active programmes, one purpose".',
      impact: 'Eliminates factual contradiction on the first screen.',
      box: { x: 43.5, y: 70, w: 15, h: 10 },
    },

    // Page 2: Causes & Our Story
    {
      id: 'ann-causes-1',
      pageId: 'page-causes',
      title: 'Generic office stock image on Project Vikas card',
      category: 'Content',
      severity: 'Medium',
      issue:
        'While Project Udaan and Our Story showcase genuine Indian community impact, Project Vikas displays an unrelated Western office stock photograph that breaks visual authenticity.',
      recommendation:
        'Replace the Project Vikas card photo with real photographs from InAmigos internship workshops, mentorship cohorts, or certificate sessions.',
      impact: 'Strengthens authenticity and brand cohesion across programmes.',
      box: { x: 67, y: 0.5, w: 27.5, h: 26 },
    },
    {
      id: 'ann-causes-2',
      pageId: 'page-causes',
      title: 'Cause cards lack concrete impact numbers and clear CTA',
      category: 'UX',
      severity: 'Medium',
      issue:
        'Each programme card only displays a short tagline and a small corner arrow, leaving visitors unsure how much reach the programme has achieved or what clicking the card will open.',
      recommendation:
        'Include one verified impact stat per cause (for example, "1,000+ internships facilitated" on Vikas) and an explicit text action ("Explore programme").',
      impact: 'Increases click-through into cause detail and donation flows.',
      box: { x: 5.5, y: 27, w: 89, h: 21 },
    },
    {
      id: 'ann-causes-3',
      pageId: 'page-causes',
      title: 'Unbalanced Our Story split & cropped field photo',
      category: 'Layout',
      severity: 'Low',
      issue:
        'The Our Story photo sits low with large empty margins while the right-hand headline spans five stacked lines, pushing the actual founder story paragraph below the viewport.',
      recommendation:
        'Tighten the display heading scale to 2–3 balanced lines, align the image top edge with the "OUR STORY" kicker, and bring the founder narrative into immediate view.',
      impact: 'Improves vertical pacing and scannability of the foundation story.',
      box: { x: 10, y: 63, w: 83, h: 36 },
    },

    // Page 3: Newsletter & Footer
    {
      id: 'ann-footer-1',
      pageId: 'page-footer',
      title: 'Newsletter input relies on placeholder without visible label',
      category: 'Accessibility',
      severity: 'Medium',
      issue:
        'The email field uses placeholder text ("Your email address") with no persistent visible label, privacy note, or frequency expectation.',
      recommendation:
        'Add a visible label ("Email address") above the input and a concise reassurance line ("Monthly impact updates. Unsubscribe anytime.").',
      impact: 'Meets WCAG form labeling guidance and improves subscription trust.',
      box: { x: 57, y: 17.5, w: 32.5, h: 9.5 },
    },
    {
      id: 'ann-footer-2',
      pageId: 'page-footer',
      title: 'Opaque black box behind footer brand mark',
      category: 'Design',
      severity: 'High',
      issue:
        'The InAmigos logo inside the dark forest-green footer appears on a harsh solid black square background, creating an unfinished visual cut-out.',
      recommendation:
        'Export a clean transparent SVG or white-monochrome PNG version of the InAmigos emblem specifically calibrated for dark backgrounds.',
      impact: 'Removes a noticeable visual defect across every page of the site.',
      box: { x: 10.5, y: 45, w: 4.5, h: 7 },
    },
    {
      id: 'ann-footer-3',
      pageId: 'page-footer',
      title: 'Inconsistent email address (Gmail vs. custom domain)',
      category: 'Content',
      severity: 'High',
      issue:
        'The footer lists inamigosfoundation@gmail.com while the Contact section directly above uses support@inamigosfoundation.org.in, creating conflicting support channels.',
      recommendation:
        'Standardize all public contact blocks on the official domain email (support@inamigosfoundation.org.in) and make it a clickable mailto link.',
      impact: 'Reinforces institutional trust for CSR partners and donors.',
      box: { x: 10.5, y: 73, w: 17.5, h: 4.5 },
    },
    {
      id: 'ann-footer-4',
      pageId: 'page-footer',
      title: 'LinkedIn missing from footer social channels',
      category: 'UX',
      severity: 'Medium',
      issue:
        'Only Facebook and Instagram links appear in the footer, omitting LinkedIn even though InAmigos actively runs internships, student tasks, and CSR outreach on LinkedIn.',
      recommendation:
        'Add official LinkedIn and YouTube links alongside Facebook and Instagram in the footer social bar.',
      impact: 'Connects students, volunteers, and corporate sponsors directly to active channels.',
      box: { x: 10.5, y: 78, w: 8, h: 6.5 },
    },

    // Page 4: Donation Flow
    {
      id: 'ann-donate-1',
      pageId: 'page-donate',
      title: 'Placeholder test option left inside live cause dropdown',
      category: 'Content',
      severity: 'High',
      issue:
        'Inspecting the "Designate to" selector reveals an unpublished test entry ("New — Serving Humanity") listed below the six real programmes.',
      recommendation:
        'Remove the test CMS record immediately and add a pre-publish checklist for database-driven donation dropdowns.',
      impact: 'Prevents donor hesitation during checkout.',
      box: { x: 31.5, y: 37.5, w: 36.8, h: 8.5 },
    },
    {
      id: 'ann-donate-2',
      pageId: 'page-donate',
      title: 'Disabled "Monthly" toggle creates dead-end friction',
      category: 'UX',
      severity: 'Medium',
      issue:
        'Showing a prominent disabled "Monthly" tab paired with "Monthly giving will be available soon" highlights an incomplete feature inside a high-intent payment form.',
      recommendation:
        'Hide the frequency switcher until recurring payments launch, or replace it with a subtle "Interested in monthly giving? Notify me" link after checkout.',
      impact: 'Keeps the donation path focused and removes perceived incompleteness.',
      box: { x: 31.5, y: 49, w: 16.5, h: 12 },
    },
    {
      id: 'ann-donate-3',
      pageId: 'page-donate',
      title: 'No tangible impact equivalents or 80G tax badge near amounts',
      category: 'Conversion',
      severity: 'High',
      issue:
        'Donors see raw tiers (₹500 to ₹10,000) without any explanation of what each contribution funds, and the 80G tax-exemption benefit is buried in the footer instead of beside the payment button.',
      recommendation:
        'Add dynamic impact copy beneath the selected amount (e.g., "₹1,000 provides school supplies for 2 children under BachpanShala") and surface an 80G tax receipt & payment security summary inside the card.',
      impact: 'Proven nonprofit UX pattern to increase average gift size and completion rate.',
      box: { x: 31.5, y: 63.5, w: 30, h: 14 },
    },
    {
      id: 'ann-donate-4',
      pageId: 'page-donate',
      title: 'Primary "Donate ₹1,000" button falls below the desktop fold',
      category: 'Layout',
      severity: 'Medium',
      issue:
        'Because the donation card stacks every field in a single vertical column with generous gaps, the primary submission CTA is cut off below the 900px desktop fold.',
      recommendation:
        'Adopt a balanced two-column desktop layout: donation inputs on the left and a sticky impact + 80G transparency summary with the Donate CTA visible above the fold.',
      impact: 'Improves form visibility and reduces abandonment on laptop screens.',
      box: { x: 30, y: 80, w: 40, h: 18 },
    },
  ],
  checklist: [
    {
      id: 'chk-1',
      label: 'Take screenshots of the website',
      detail: '4 desktop views of inamigosfoundation.org.in captured (add mobile or extra pages anytime).',
      completed: true,
    },
    {
      id: 'chk-2',
      label: 'Mark areas of improvement (highlights & comments)',
      detail: '15 annotated areas documented across Design, Content, Layout, UX, Accessibility, and Conversion.',
      completed: true,
    },
    {
      id: 'chk-3',
      label: 'Compile everything in a Word document or PDF',
      detail: 'Export from the Report tab using Download Word (.doc) or Print / Save as PDF.',
      completed: false,
    },
    {
      id: 'chk-4',
      label: 'Upload the final document in your Drive folder',
      detail: 'Place the exported .doc or .pdf report in your assigned Task 2 Google Drive submission folder.',
      completed: false,
    },
    {
      id: 'chk-5',
      label: 'Share on LinkedIn or social media, tag InAmigos Foundation & take a screenshot',
      detail: 'Use the ready-to-post LinkedIn draft below, attach 1–2 annotated screenshots, tag @InAmigos Foundation, and capture proof.',
      completed: false,
    },
    {
      id: 'chk-6',
      label: 'Keep all original files saved in your Drive',
      detail: 'Save raw screenshots, annotated PNGs, Word/PDF report, and your LinkedIn post screenshot in Drive.',
      completed: false,
    },
  ],
  linkedinDraft: `Just completed Task 2: Website Improvement Analysis for @InAmigos Foundation (https://inamigosfoundation.org.in).

I analyzed 4 key areas of the website — Homepage Hero, Causes & Our Story, Global Footer, and the Donation Flow — and marked 15 specific opportunities across UX, visual polish, content consistency, and donor conversion:
- Aligning the "7 programmes" overview stat with the 6 displayed cause cards and refreshing hero photography contrast
- Standardizing contact channels on the official domain email and adding LinkedIn to the footer
- Surfacing 80G tax-exemption reassurance, tangible rupee impact tiers, and removing a placeholder dropdown item in the /donate flow

Conducting a structured screenshot audit was a rewarding exercise in user-centered thinking and clear visual communication.

Thank you @InAmigos Foundation for the practical challenge!
#InAmigosFoundation #UXAnalysis #WebsiteAudit #UserExperience #WebDesign #InternshipTask`,
};
