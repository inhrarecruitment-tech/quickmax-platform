# QuickRecruitment

**Connecting Talent to Opportunity.**

QuickRecruitment is an independent international recruitment website project. This repository is separate from the protected QuickMax production repository `quickmax-new`.

## Project principles

- Professional, accessible and mobile-responsive corporate website.
- Deep navy, corporate blue, restrained red accents and neutral backgrounds.
- No fabricated vacancies, employer names, logos, testimonials or performance statistics.
- Vacancies are published only after employer details, role information and authority to advertise are verified.
- No guarantee of employment, interview, placement or visa.
- Visa processing is outside the scope of this website.
- Candidate accounts, CV/document uploads, application tracking and payments are not active in this initial public-site stage.
- The proposed GH₵250 one-time lifetime access fee is not displayed or collected. Payment activation requires legal and regulatory review in Ghana, including licensing, fee, refund and data-protection requirements.

## Current stage

This branch contains the initial public-facing information website only. It does not yet provide authentication, a candidate portal, employer portal, database, document storage, payment collection or live vacancy management.

## Deployment

The project uses a Cloudflare Worker with static assets in `public/`.

- Worker entry: `src/index.js`
- Static website: `public/`
- Cloudflare configuration: `wrangler.jsonc`

The `quickrecruitment-build` branch is a build/review branch. Do not merge it into `main` or deploy it to the existing Cloudflare production project until the owner has reviewed and approved the website and deployment target.

## Protected project separation

Never connect this project to QuickMax production databases, secrets, payment providers, APIs or customer data. The original repository state is preserved in branch `backup-before-quickrecruitment`.
