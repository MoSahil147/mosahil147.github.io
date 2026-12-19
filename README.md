# Sahil Mohapatra: Portfolio

Personal portfolio website of **Sahil Mohapatra**, AI/ML Engineer at Infinia Technologies (LLM, RAG, Agentic AI) and Computer Science undergraduate at BITS Pilani, Dubai Campus.

 **Live site:** [mosahil147.github.io](https://mosahil147.github.io)

## About

A single-page portfolio built with plain HTML, CSS and JavaScript, with no frameworks and no build step. It showcases projects, work experience, education, skills, certifications and hobbies, with a video hero section and smooth scroll navigation.

## Sections

- **About Me**: quick intro
- **Projects**: GitFlix, SpendWeiss, Social Media Content Analysis, Healthcare AI Assistant (RAG), Scuba-Doo, FootballNotch, LLM Fine-Tuning with LoRA, Predictive Analysis of Social Media, Icons of Porsche Checklist, Music Streaming Platform UI
- **Experience**: Infinia Technologies (AI/ML Engineer), ODeX Global (Backend AI/ML Intern), Skolar EdTech (Full-Stack Web Dev Intern)
- **Education**: BITS Pilani, Dubai Campus
- **Skills**: languages, frameworks/tools and areas of expertise
- **Certifications**: courses and hackathon results
- **Hobbies**
- **Contact**: LinkedIn, email, GitHub, Instagram, X

## Tech Stack

- HTML5
- CSS3 (custom properties, grid, clamp)
- Vanilla JavaScript
- Motion via CDN: GSAP 3.13 + ScrollTrigger, Lenis 1.3 smooth scroll (page still renders and works without them)

## Project Structure

```
.
├── index.html
├── style.css       # all styles (new theme appended at the bottom)
├── main.js         # interactions: Lenis + GSAP ScrollTrigger, cursor, mobile nav
├── script.js       # legacy, unreferenced
├── assets/
│   ├── images/           # images used on the site
│   ├── videos/           # hero video
│   └── unused/            # unreferenced media, kept for reference (gitignored)
└── README.md
```

## Running Locally

No build step required, just open the page in a browser:

```bash
git clone https://github.com/MoSahil147/mosahil147.github.io.git
cd mosahil147.github.io
open index.html   # or double-click the file
```

## Contact

Questions or suggestions are most welcome, do reach out via any of the links on the site's Contact section.
