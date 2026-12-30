# Content review: items for Mojisola Adebimpe Oladele

This website was expanded with new services, articles and photography. Nothing below should go live as fact until the lead therapist has confirmed it. Tick off each item, or edit the file it names.

---

## 1. Services to confirm

There are fifteen services in five areas of practice (`src/data/serviceCategories.ts`). The six original services keep their original wording and have been placed into categories. **Nine services are new.** They came from a gap analysis of the topics covered on perceptionmodifier.com (see section 3), are written in original wording, and name no specific treatment method.

| Area | Service (file in `src/content/services/`) | Status |
|---|---|---|
| Mental health & wellbeing | Mental Health & Emotional Wellness Support (`mental-health-support`) | Original |
| | Anxiety Counselling (`anxiety-counselling`) | **New, please confirm** |
| | Depression & Low Mood Counselling (`depression-counselling`) | **New, please confirm** |
| | Stress Management Counselling (`stress-management`) | **New, please confirm** |
| | Assessment & Referral (`assessment-and-referral`) | **New, please confirm** |
| Trauma & loss | Trauma Therapy (`trauma-therapy`) | Original |
| | Grief Counselling (`grief-counselling`) | Original |
| Recovery & change | Addiction Recovery Counselling (`addiction-recovery`) | Original |
| | Breaking Unhealthy Patterns (`behavioural-challenges`) | **New, please confirm** |
| | Anger & Emotional Regulation (`anger-emotional-regulation`) | **New, please confirm** |
| Relationships & growth | Relationship, Couples & Family Counselling (`relationship-family-counselling`) | **New, please confirm** |
| | Self-Esteem & Personal Growth (`self-esteem-personal-growth`) | **New, please confirm** |
| Community & training | Stress Management & Resilience Workshops (`stress-resilience-workshops`) | Original |
| | Training for Church Counsellors (`church-counsellor-training`) | Original |
| | Mental Health Talks & Promotion (`mental-health-promotion`) | **New, please confirm** |

**To remove a service:** delete its `.md` file. Also remove its slug from `src/data/support.ts` and from the `relatedServices` of any article; the build fails loudly if a reference is left behind.

### Specific points to confirm

- [ ] **Couples and family work.** Does the practice see couples or whole families together, or only individuals who talk about their relationships?
- [ ] **Assessment & Referral.** The page says the practice can help people understand what they are experiencing and refer them onward. It also says that experiences such as severe depression, or hearing or seeing things others do not, may need medical or psychiatric assessment. Please confirm:
  - the scope of assessment;
  - whether the practice has referral relationships, without naming any partner unless one is confirmed.
- [ ] **Treatment methods.** The site names no modalities, such as CBT, EMDR, solution-focused therapy or motivational interviewing. If Mojisola is trained in specific approaches, they can be added to the relevant service pages.
- [ ] **Specialist populations.** The site does not say the practice works with **children or adolescents**, older adults, or particular communities. One line mentions that relationship difficulties affect children, but that is not an offer to see them. Please confirm whom the practice works with.
- [ ] **Delivery formats.** Online sessions, home visits, group therapy, fees and session lengths are **not mentioned** anywhere. The FAQ points people to the enquiry form instead. Add these once they are confirmed.
- [ ] **Talks & promotion.** Confirm that the practice offers talks to schools, workplaces and faith communities.

## 2. Articles: all fourteen are drafts awaiting review

Every article in `src/content/insights/` is set to `review: pending`, so the article page shows an "Awaiting professional review" note.

- Articles are credited to the **"Quest Calm editorial team"**. They are **not** attributed to Mojisola, and nothing says she reviewed them.
- Each article cites the public sources it draws on (WHO, NIMH, NHS, NIDA) in a "Sources & further reading" list.

**For each article:**
1. Read it and edit anything that doesn't reflect how the practice works.
2. Set `review: approved`.
3. Only if Mojisola wants to be named, set `author:` to her name.

To hide an article, set `draft: true`.

- [ ] what-to-expect-from-your-first-therapy-session (the featured "Start here" article)
- [ ] understanding-anxiety
- [ ] depression-is-more-than-sadness
- [ ] healthy-ways-to-manage-stress
- [ ] noticing-stress-before-it-overwhelms-you
- [ ] signs-you-may-need-emotional-support
- [ ] there-is-no-right-way-to-grieve
- [ ] supporting-someone-who-is-grieving (uses an illustrative name, "Mama Bisi", which is not a real client)
- [ ] understanding-addiction
- [ ] what-recovery-really-looks-like
- [ ] building-emotional-resilience
- [ ] breaking-unhealthy-patterns
- [ ] understanding-emotional-triggers
- [ ] faith-family-and-asking-for-help

The first-session article in particular describes a typical first appointment in general terms. Please make sure it matches how Mojisola actually runs a first session.

## 3. Perception Modifier: reference only

perceptionmodifier.com was studied **only** to find gaps in the range of topics covered.

- None of its design, text, testimonials, credentials, pricing, contact details or affiliations was used.
- Two of its blog posts cover topics our readers might value:
  - "Loneliness; A Catalyst For Addiction"
  - "Anxiety and Your Physical Health"
- They were **not** reproduced or paraphrased.
- [ ] If you would like to share them, link to them with clear attribution, or ask Perception Modifier for permission first.

## 4. Photography

- **Source and licence.** All 28 photographs are from **Pexels**. Each photo page was checked and shows "Free to use" under the [Pexels License](https://www.pexels.com/license/). The licence allows commercial use and editing, and does not require attribution, although every photographer is credited on `/photo-credits`.
- **Licensing record.** For each photo, `src/data/photos.ts` records the original source URL, the photographer and their profile, the location where Pexels gives one, the alt text, and the edits made.
- **Edits.** Every photo received the same scripted, light-touch treatment, re-applied from the original Pexels files for the new palette:
  - resized;
  - a gentle split tone towards the brand palette (slightly cooler shadows, slightly warmer highlights, a softened black point);
  - slightly less saturation on the most vivid images;
  - a small exposure lift on darker images;
  - light sharpening.

  There was **no retouching of faces or skin**, no compositing and no AI generation. No image-generation tool was available, and none was needed.
- **The people pictured are models or members of the public.** They are not Quest Calm clients or staff, and no image shows a real session. This is stated on the credits page and in the footer. The only real photograph is Mojisola's own, unaltered portrait.
- [ ] **Pexels terms to note before launch:**
  - The licence says "identifiable people may not appear in a bad light or in a way that is offensive".
  - Several photos appear beside topics such as depression, addiction and grief. I chose images showing calm, dignity or warmth (no distress), and the site states they are illustrative.
  - Pexels does **not** provide or guarantee model releases.
  - If you want extra certainty for the most sensitive placements (the depression, addiction and anxiety pages), consider commissioned photography or images with documented releases.
- [ ] Check the overall impression the photographs give and swap any you don't like.

## 5. Discover Yourself (temperament reflection), awaiting review

- **Status.** `/discover-yourself` is built and linked in the navigation, but stays in **draft** (`temperamentReview: 'pending'` in `src/data/temperament.ts`). While in draft it:
  - shows a visible "Preview" notice;
  - is marked `noindex`;
  - is left out of the sitemap;
  - links prominently to the original external test.
- **Licensing.** The reference test, the *OSPP Four Temperaments Test* by Open Psychometrics, is licensed **CC BY-NC-SA 4.0 (non-commercial)**. Its site describes it as "for educational and entertainment use only". None of its questions, scoring or code was used. All 20 statements, the five-point scale, the scoring (each temperament totals 0–20 points) and all four profiles were written independently. The page links to the original test with attribution and says Quest Calm is not affiliated with it.
- **Professional position.** The page says clearly that the reflection is educational, not diagnostic, and not clinically validated. It also explains that the four temperaments are an ancient idea rather than modern psychological science. The source test's own validation found only modest accuracy.
- **Privacy.** Answers are scored in the browser and held only in memory. Nothing is stored, sent or tracked, no account or email is asked for, and "Restart" or "Exit & clear" wipes everything. Automated tests confirmed that no network requests, storage or URL changes happen while someone answers. If Plausible analytics is switched on, it records page views only, never answers.
- [ ] Mojisola to review all 20 statements, the four profiles (strengths, growth areas, reflective questions and practices) and the resources each profile recommends.
- [ ] Once approved, set `temperamentReview` to `'approved'`. This removes the preview notice and the `noindex`, and adds the page to the sitemap.

## 6. ANEPCO logo

- The website used to show an invented "ANEPCO" seal and badge. Both have been replaced with the supplied logo, which was cropped and masked to its circle and is otherwise unaltered. It appears on the therapist page and in the home page's therapist section.
- **Name spelling.** The logo spells the organisation "Africa Network of Professional **Counselors**", so the site now uses that spelling for the organisation's name.
- **Membership wording.** The site presents the membership as Mojisola's personal membership, with a note that it "does not indicate accreditation or endorsement of Quest Calm Therapy".
- [ ] **Permission.** Confirm that ANEPCO allows members to display its logo on a practice website, and whether it has usage guidelines.
- [ ] **Better file.** The supplied image is small (about 320px). Ask ANEPCO for an official high-resolution or SVG file so the logo stays crisp on high-density screens. Do not upscale or redraw it.

## 7. Redesign: new direction and copy to approve

The site has been rebuilt with a lighter direction: porcelain, mist green, muted teal, warm sand and deep forest, set in Plus Jakarta Sans, with a new sculptural animation on the homepage.

- [ ] **The signature animation.** A porcelain sculpture changes as you scroll through four chapters:
  - **Complexity:** fluid streams circle the form.
  - **Awareness:** they settle into a calm head.
  - **Understanding:** the back of the head opens into a fine lattice.
  - **Connection:** two linked rings.

  The head is an artistic form, not a medical or anatomical image. Please confirm the metaphor feels right for the practice.
- [ ] **New homepage copy.** The hero ("Making sense of what you feel, with someone trained to help."), the introduction, the four chapter texts (`src/data/home.ts`) and the closing call to action are new writing. The final chapter says, on purpose, that counselling "will not make life free of difficulty".
- [ ] **Who the practice supports.** The homepage lists "Adults, young people and older people; couples and families; groups and churches". Please confirm.
- [ ] **Copy rewrite across the site.** Headings, buttons, page introductions, About principles and the therapist page were rewritten in plain British English without dashes. The facts are unchanged. Official names keep their own spelling ("Certified Professional Counselor/Therapist", "Africa Network of Professional Counselors").
- [ ] **New photographs.** Six Pexels photographs were added and are credited on `/photo-credits`:
  - women talking in a kitchen (PNW Production);
  - two women over coffee (Thirdman);
  - two photographs of a man in thought (August de Richelieu);
  - a woman by a window (Iyke Ibeh);
  - a woman with eyes closed, Bauchi (Bakarii_photography).

  The people pictured are models, not clients or staff, and the footer says that photography is illustrative. Three earlier photographs were removed. All photos received a subtle, consistent colour grade; no content was altered.
- **Mojisola's portrait.** The photograph file is unchanged and is never retouched or overlaid. It appears on the homepage feature, the therapist page and, new in this version, as a small round avatar in the hero's "Led by" line. The avatar is a CSS crop of the same file.
- **Urgent help.** The crisis notice opens the footer on every page, and the hero links to it ("In crisis? Get urgent help"). The wording is unchanged.
- **Fonts.** Plus Jakarta Sans and Newsreader are open source (SIL Open Font License) and self-hosted. No external font service is called.

## 8. Already flagged in the README (unchanged)

- [ ] Contact details, address and social links in `src/config/site.ts` (currently empty until confirmed)
- [ ] The privacy policy template (`src/pages/privacy.astro`) needs review against NDPA 2023
- [ ] The enquiry form provider
