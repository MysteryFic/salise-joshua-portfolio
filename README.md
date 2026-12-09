# Joshua Salise | JSON-Driven Portfolio

**Author:** Joshua Salise (GitHub: [MysteryFic](https://github.com/MysteryFic))
**Course:** IT 110 Final Project

## Description
A personal portfolio website whose content comes entirely from `data/portfolio.json`. JavaScript fetches the file and builds every section in the page, so adding a project, skill, education record, or social link only requires editing the JSON.

## Technologies
HTML5, CSS3 (Flexbox and Grid), vanilla JavaScript, static JSON, GitHub Pages.

## Features
- JSON content loaded with `fetch()`, with a loading state and a visible error state (with a retry button)
- Sections rendered from arrays: skills, projects, education, social links
- Project filter by category
- Dark and light theme toggle (remembered between visits)
- Mobile menu
- Active navigation highlighting while scrolling
- Back-to-top button
- Responsive layout, semantic HTML, and visible keyboard focus styles

## Links
- Repository: https://github.com/MysteryFic/salise-joshua-portfolio
- Live site: https://mysteryfic.github.io/salise-joshua-portfolio/

## Folder structure
```
Salise_Joshua_AIBR1/
├── index.html
├── README.md
├── data/
│   └── portfolio.json
├── css/
│   └── style.css
├── js/
│   └── script.js
└── images/
    ├── profile.jpg
    ├── project1.jpg
    ├── project2.jpg
    └── project3.jpg
```

## Screenshots
The images folder also contains the transparent portrait and projects 4–6.

### Desktop view
![Desktop screenshot of the deployed portfolio](screenshots/desktop.png)

### Mobile view
![Mobile screenshot of the portfolio](screenshots/mobile.png)
