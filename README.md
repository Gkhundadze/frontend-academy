# <img src="docs/assets/icons/rocket.svg" width="28" height="28" alt="" align="absmiddle"> Frontend Development Course

A complete, hands-on learning path for modern frontend web development—starting from absolute zero IT background (how computers, BIOS, binary, operating systems, and code execution work) all the way to React applications and production deployment.

## <img src="docs/assets/icons/book.svg" width="22" height="22" alt="" align="absmiddle"> Course Overview

This comprehensive course covers:
- **Computer & IT Foundations**: Hardware, CPU/RAM/SSD/GPU, BIOS/UEFI boot, binary & UTF-8, operating systems, how code runs (V8 JIT, Stack/Heap), and IT roles
- **HTML**: Structure, semantics, media, tables, SEO, forms and modern interactive elements
- **CSS**: Styling, layout, responsive design and animation, including modern CSS
- **JavaScript**: Programming basics to advanced concepts
- **Tooling & TypeScript**: Node.js, npm, Vite, static types, interfaces, discriminated unions, generics, utility types and typed DOM apps
- **React**: Modern component-based applications, React + TypeScript, React Router, TanStack Query, full-stack Auth & DB (Supabase), and SSR/Next.js rendering modes
- **Design Thinking**: User research, personas, wireframing and prototyping
- **Professional Skills**: Performance, accessibility, Git, deployment, collaboration

**Duration**: 26 weeks live (expanding toward 30-week full Junior Frontend Engineer track)
**Lessons**: 69 lessons in 8 parts (`Part 0` – `Part 7`)
**Projects**: 7 hands-on practice projects (all with full source code), more coming
**Format**: Web-based documentation with live interactive simulators and runnable code examples

## <img src="docs/assets/icons/folder.svg" width="22" height="22" alt="" align="absmiddle"> Repository Structure

```
frontend-academy/
├── index.html                 # Main course dashboard
├── docs/                      # Documentation pages
│   ├── assets/               # Shared CSS and JavaScript
│   │   ├── style.css        # Documentation styling (Modern Indigo design system)
│   │   ├── icons.js         # Custom Soft Flat Color SVG icon library (<fa-icon>)
│   │   ├── icons/           # Standalone SVG exports for Markdown/README
│   │   ├── sidebar.js       # Shared sidebar navigation (single source of truth)
│   │   ├── search.js        # Quick Search Command Palette (Ctrl+K / /)
│   │   ├── search-index.js  # Pre-built client-side search index (file:// safe)
│   │   ├── visuals.css/.js  # Shared interactive lesson animation engine
│   │   └── script.js        # Code editor, Run sandbox, dark mode, mobile menu
│   │
│   │   # Part 0: Computer & IT Foundations
│   ├── computer-hardware-boot.html
│   ├── binary-data-representation.html
│   ├── operating-systems-processes.html
│   ├── how-code-runs.html
│   ├── it-ecosystem-roles.html
│   │
│   │   # Part 1: HTML
│   ├── web-fundamentals.html
│   ├── html-basics.html
│   ├── html-links-media.html
│   ├── html-tables.html
│   ├── semantic-html.html
│   ├── html-head-seo.html
│   ├── html-forms.html
│   ├── html-interactive.html
│   │
│   │   # Part 2: CSS
│   ├── css-basics.html
│   ├── css-colors.html
│   ├── css-units.html
│   ├── css-typography.html
│   ├── box-model.html
│   ├── css-positioning.html
│   ├── css-pseudo-classes.html
│   ├── flexbox.html
│   ├── css-grid.html
│   ├── responsive-design.html
│   ├── responsive-images.html
│   ├── css-transitions-animations.html
│   ├── scss-basics.html
│   ├── css-architecture.html
│   │
│   │   # Parts 3-7: JavaScript, TypeScript, React, Design, Professional Skills
│   ├── javascript-basics.html
│   ├── dom-manipulation.html
│   ├── react-introduction.html
│   ├── accessibility.html
│   ├── deployment.html
│   └── ... (see the sidebar for the full list)
├── projects/                  # Practice projects
│   ├── landing-page/         # Responsive product landing page
│   ├── dark-mode/
│   ├── burger-menu/          # Accessible hamburger navigation
│   ├── snake-game/
│   ├── memory-game/          # Card-matching game with best scores
│   ├── quiz-app/
│   └── react-tic-tac-toe/    # React + Vite (npm install && npm run dev)
├── scripts/
│   ├── build-search-index.js # Regenerates docs/assets/search-index.js
│   └── export-icons-svg.js   # Exports docs/assets/icons/*.svg from icons.js
└── README.md                  # This file
```

## <img src="docs/assets/icons/target.svg" width="22" height="22" alt="" align="absmiddle"> Getting Started

### Option 1: View Locally

1. **Clone or download this repository**:
   ```bash
   git clone https://github.com/Gkhundadze/frontend-academy.git
   cd frontend-academy
   ```

2. **Open in browser**:
   - Simply open `index.html` in your web browser
   - No server or build process required!

3. **Start learning**:
   - Navigate through lessons using the sidebar
   - Follow the course sequentially from Week 1

### Option 2: Use a Local Server (Recommended)

For the best experience, especially with projects that use ES6 modules:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js
npx http-server

# Using PHP
php -S localhost:8000
```

Then open: `http://localhost:8000`

## <img src="docs/assets/icons/book.svg" width="22" height="22" alt="" align="absmiddle"> Course Curriculum

### Part 0: Computer & IT Foundations (Weeks 1-2)

Build a rock-solid mental model from absolute zero before writing code:

- **Week 1**: Inside the Machine (Hardware, CPU/RAM/SSD/GPU, BIOS/UEFI & Boot), Bits, Electricity & Digital Data (transistors, logic gates, binary, UTF-8, RGB pixels), Operating Systems, Processes & Files (Kernel, Linux, GUI ↔ CLI)
- **Week 2**: How Code Runs (Machine code, Compiler vs Interpreter vs V8 JIT, Stack vs Heap, Cloud servers), The Modern IT Ecosystem (Frontend, Backend, Databases, Cloud/DevOps, QA, UI/UX, Agile SDLC)

### Part 1: HTML (Weeks 3-4)

Learn the structure of the web:

- **Week 3**: Web Fundamentals, HTML Basics, Links, Images & Media, Tables
- **Week 4**: Semantic HTML, Head, Meta & SEO, HTML Forms (inputs & native validation), Interactive Elements (`<details>`, `<dialog>`, `popover`)

### Part 2: CSS (Weeks 5-8)

Style, lay out and animate pages:

- **Week 5**: CSS Basics, CSS Colors, CSS Units, Typography & Web Fonts
- **Week 6**: Box Model, Positioning & z-index, Pseudo-Classes & Pseudo-Elements
- **Week 7**: Flexbox, CSS Grid, Responsive Design, Responsive Images
- **Week 8**: Transitions & Animations, SCSS Basics, CSS Architecture + **Project**: Responsive Landing Page

**Project**: Responsive Landing Page

### Part 3: JavaScript (Weeks 9-14)

Master programming and interactivity:

- **Week 9**: JavaScript Basics (variables, operators, conditionals, loops, functions), Objects & Arrays
- **Week 10**: Array Methods (`map`, `filter`, `reduce`), DOM Manipulation
- **Week 11**: Web Storage API (`localStorage`, `sessionStorage`), Event Handling + **Projects**: Dark Mode Toggle & Burger Menu
- **Week 12**: Async JavaScript (Promises, `async`/`await`), Fetch & Working with APIs
- **Week 13**: Advanced JavaScript (closures, `this`, prototypes, Event Loop), Modern JS (ES6+ & ES Modules), JavaScript Classes
- **Week 14**: Canvas & Animation, Debugging & Algorithmic Thinking (DevTools breakpoints, Stack traces, Big-O intuition, recursion) + **Projects**: Snake Game, Memory Game & Quiz App

**Projects**: Dark Mode Toggle, Burger Menu, Snake Game, Memory Game, Quiz App

### Part 4: Tooling & TypeScript (Weeks 15-16)

Bridge browser sandboxes to production developer workflows and static typing:

- **Week 15**: Terminal, npm & Vite Tooling (`package.json`, HMR, production builds, ESLint/Prettier), TypeScript Fundamentals, Interfaces, Unions & Type Narrowing (Discriminated Unions)
- **Week 16**: Generics, Utility Types & APIs (`Partial`/`Pick`/`Omit`/`Record`, typed `fetch`, Zod runtime validation), TypeScript with the DOM & Project Setup

### Part 5: React (Weeks 17-23)

Build modern, production-grade React & TypeScript applications:

- **Week 17**: React Introduction, Components & JSX
- **Week 18**: Props & State, Event Handling + **Project**: Tic Tac Toe
- **Week 19**: Lists & Keys, Forms in React
- **Week 20**: React Hooks (`useEffect`, `useRef`, custom hooks), Context API, Context: Best Practices (`useMemo`, React 19 `use()`)
- **Week 21**: React with TypeScript (typed props, events, hooks & generic components), Routing & Multi-Page Apps (React Router, dynamic params, nested layouts, protected routes)
- **Week 22**: Server State & Data Fetching (TanStack Query, caching, `staleTime`, optimistic updates), Full-Stack React: Auth & Database (Supabase, PostgreSQL, Row-Level Security)
- **Week 23**: Rendering & Next.js Overview (CSR vs SSR vs SSG vs RSC), Styling Approaches (CSS Modules, CSS-in-JS, utility classes), Tailwind CSS

**Projects**: Tic Tac Toe (Movie Database App and Mini E-commerce coming soon)

### Part 6: Design Thinking (Week 24)

Design user-centered interfaces before writing code:

- **Week 24**: Introduction to Design Thinking, User Research & Personas, Wireframing & Prototyping

### Part 7: Professional Skills (Weeks 25-26)

Industry best practices for shipping production apps:

- **Week 25**: Performance Optimization (Core Web Vitals), Web Accessibility (WCAG & ARIA), Git & GitHub
- **Week 26**: Team Collaboration, Deployment & **Final Portfolio Showcase**

## <img src="docs/assets/icons/sparkle.svg" width="22" height="22" alt="" align="absmiddle"> Interactive Visuals Coverage

Interactive animations and step-by-step illustrations (`docs/assets/visuals.js`) are being rolled out across the curriculum.
Current progress: **20 / 69 lessons · 111 interactive widgets**.

| Part | Progress | Completed Lessons |
|---|---|---|
| **Part 0: Computer & IT Foundations** | 5 / 5 | Inside the Machine: Hardware & Boot (4 + 5 3D videos + 5 KA audio mentors), Bits, Electricity & Digital Data (4 + 4 3D videos + 4 KA audio mentors), Operating Systems, Processes & Files (2), How Code Runs (3), The Modern IT Ecosystem (2) |
| **Part 1: HTML** | 7 / 8 | Web Fundamentals (17), HTML Basics (14), Links, Images & Media (15), Tables (6), Semantic HTML (5), Head, Meta & SEO (5), HTML Forms (9) |
| **Part 2: CSS** | 1 / 14 | CSS Basics (8) |
| **Part 3: JavaScript** | 2 / 13 | Async JavaScript (8), Debugging & Algorithmic Thinking (4) |
| **Part 4: Tooling & TypeScript** | 2 / 5 | Terminal, npm & Vite Tooling (1), TypeScript Fundamentals (1) |
| **Part 5: React** | 3 / 16 | Routing & Multi-Page Apps (1), Server State & Data Fetching (1), Rendering & Next.js Overview (1) |
| **Part 6: Design Thinking** | 0 / 3 | — |
| **Part 7: Professional Skills** | 0 / 5 | — |

<details>
<summary>Full 69-lesson visuals checklist</summary>

#### Part 0: Computer & IT Foundations (5 / 5)
- [x] [Inside the Machine: Hardware & Boot](docs/computer-hardware-boot.html) — 4 widgets (`foundations-visuals.js`) + 5 narrated 3D animations (`video-player.js`, KA/EN subtitles) + 5 Georgian audio-mentor quizzes (`audio-tutor.js`)
- [x] [Bits, Electricity & Digital Data](docs/binary-data-representation.html) — 4 widgets (`foundations-visuals.js`) + 4 narrated 3D animations (`video-player.js`, KA/EN subtitles) + 4 Georgian audio-mentor quizzes (`audio-tutor.js`)
- [x] [Operating Systems, Processes & Files](docs/operating-systems-processes.html) — 2 widgets (`foundations-visuals.js`)
- [x] [How Code Runs](docs/how-code-runs.html) — 3 widgets (`foundations-visuals.js`)
- [x] [The Modern IT Ecosystem](docs/it-ecosystem-roles.html) — 2 widgets (`foundations-visuals.js`)

#### Part 1: HTML (7 / 8)
- [x] [Web Fundamentals](docs/web-fundamentals.html) — 17 widgets (`web-visuals.js`)
- [x] [HTML Basics](docs/html-basics.html) — 14 widgets (`html-visuals.js`)
- [x] [Links, Images & Media](docs/html-links-media.html) — 15 widgets (`media-visuals.js`)
- [x] [Tables](docs/html-tables.html) — 6 widgets (`table-visuals.js`)
- [x] [Semantic HTML](docs/semantic-html.html) — 5 widgets (`semantic-visuals.js`)
- [x] [Head, Meta & SEO](docs/html-head-seo.html) — 5 widgets (`head-visuals.js`)
- [x] [HTML Forms](docs/html-forms.html) — 9 widgets (`forms-visuals.js`)
- [ ] [Interactive Elements](docs/html-interactive.html)

#### Part 2: CSS (1 / 14)
- [x] [CSS Basics](docs/css-basics.html) — 8 widgets (`css-basics-visuals.js`)
- [ ] [CSS Colors](docs/css-colors.html)
- [ ] [CSS Units](docs/css-units.html)
- [ ] [Typography & Web Fonts](docs/css-typography.html)
- [ ] [Box Model](docs/box-model.html)
- [ ] [Positioning & z-index](docs/css-positioning.html)
- [ ] [Pseudo-Classes & Pseudo-Elements](docs/css-pseudo-classes.html)
- [ ] [Flexbox](docs/flexbox.html)
- [ ] [CSS Grid](docs/css-grid.html)
- [ ] [Responsive Design](docs/responsive-design.html)
- [ ] [Responsive Images](docs/responsive-images.html)
- [ ] [Transitions & Animations](docs/css-transitions-animations.html)
- [ ] [SCSS Basics](docs/scss-basics.html)
- [ ] [CSS Architecture](docs/css-architecture.html)

#### Part 3: JavaScript (2 / 13)
- [ ] [JavaScript Basics](docs/javascript-basics.html)
- [ ] [Objects & Arrays](docs/javascript-objects-arrays.html)
- [ ] [Array Methods](docs/array-methods.html)
- [ ] [DOM Manipulation](docs/dom-manipulation.html)
- [ ] [Web Storage API](docs/web-storage.html)
- [ ] [Event Handling](docs/event-handling.html)
- [x] [Async JavaScript](docs/async-javascript.html) — 8 widgets (`async-visuals.js`)
- [ ] [Fetch & Working with APIs](docs/fetch-api.html)
- [ ] [Advanced JavaScript](docs/advanced-javascript.html)
- [ ] [Modern JS (ES6+)](docs/modern-javascript.html)
- [ ] [JavaScript Classes](docs/javascript-classes.html)
- [ ] [Canvas & Animation](docs/canvas-basics.html)
- [x] [Debugging & Algorithmic Thinking](docs/debugging-algorithms.html) — 4 widgets (`debugging-visuals.js`)

#### Part 4: Tooling & TypeScript (2 / 5)
- [x] [Terminal, npm & Vite Tooling](docs/terminal-npm-vite.html) — 1 widget (`visuals.js` anatomy)
- [x] [TypeScript Fundamentals](docs/typescript-basics.html) — 1 widget (`visuals.js` anatomy)
- [ ] [Interfaces, Unions & Type Narrowing](docs/typescript-interfaces-unions.html)
- [ ] [Generics, Utility Types & APIs](docs/typescript-generics-async.html)
- [ ] [TypeScript with the DOM & Setup](docs/typescript-dom-migration.html)

#### Part 5: React (3 / 16)
- [ ] [React Introduction](docs/react-introduction.html)
- [ ] [Components & JSX](docs/react-components.html)
- [ ] [Props & State](docs/react-props-state.html)
- [ ] [Event Handling](docs/react-events.html)
- [ ] [Lists & Keys](docs/react-lists.html)
- [ ] [Forms in React](docs/react-forms.html)
- [ ] [React Hooks](docs/react-hooks.html)
- [ ] [Context API](docs/react-context.html)
- [ ] [Context: Best Practices](docs/react-hooks-usecontext.html)
- [ ] [React with TypeScript](docs/react-typescript.html)
- [x] [Routing & Multi-Page Apps](docs/react-router.html) — 1 widget (`react-ecosystem-visuals.js`)
- [x] [Server State & Data Fetching](docs/react-data-fetching.html) — 1 widget (`react-ecosystem-visuals.js`)
- [ ] [Full-Stack React: Auth & Database](docs/react-supabase-auth.html)
- [x] [Rendering & Next.js Overview](docs/nextjs-rendering-overview.html) — 1 widget (`react-ecosystem-visuals.js`)
- [ ] [Styling Approaches](docs/react-styling.html)
- [ ] [Tailwind CSS](docs/tailwind-css.html)

#### Part 6: Design Thinking (0 / 3)
- [ ] [Introduction to Design Thinking](docs/design-thinking-intro.html)
- [ ] [User Research & Personas](docs/user-research.html)
- [ ] [Wireframing & Prototyping](docs/wireframing.html)

#### Part 7: Professional Skills (0 / 5)
- [ ] [Performance Optimization](docs/performance-optimization.html)
- [ ] [Web Accessibility](docs/accessibility.html)
- [ ] [Git & GitHub](docs/git-workflow.html)
- [ ] [Team Collaboration](docs/team-collaboration.html)
- [ ] [Deployment](docs/deployment.html)

</details>

## <img src="docs/assets/icons/tip.svg" width="22" height="22" alt="" align="absmiddle"> Key Features

### <img src="docs/assets/icons/note.svg" width="19" height="19" alt="" align="absmiddle"> Detailed Documentation

Every topic includes:
- Clear explanations of concepts
- Multiple code examples
- Visual demonstrations
- Live demos (where applicable)
- Common mistakes to avoid

### <img src="docs/assets/icons/play.svg" width="19" height="19" alt="" align="absmiddle"> Runnable Code Examples

- Most HTML, JavaScript and React 19 (`19.3.1`) JSX examples have a **Run** button with a live preview
- Click **Edit** to change the code and run it again, right in the lesson
- Built-in loop protection guards both braced and braceless infinite loops (`while`, `for`, `do...while`)
- Console output is shown under the example

### <img src="docs/assets/icons/video.svg" width="19" height="19" alt="" align="absmiddle"> Interactive Animations & Illustrations

- Step-by-step animated diagrams powered by the shared `docs/assets/visuals.js` engine (see coverage table above)
- Speed slider (`0.25×`–`5×`), Play / Pause / Next step controls and `prefers-reduced-motion` support
- Localized examples (`.ge` domains, `₾` prices, Tbilisi → Frankfurt → Virginia internet traceroute, Georgian WebVTT captions)

### <img src="docs/assets/icons/sparkle.svg" width="19" height="19" alt="" align="absmiddle"> Modern HTML & CSS

New platform features are taught next to the classic way, so you can read older code and write modern code:
- **HTML**: `<dialog>`, popover, invoker commands (`command`/`commandfor`), exclusive accordions, `inert`, `<search>`, customizable `<select>`
- **CSS**: container queries, `:has()`, native nesting, `@layer`, `@scope`, subgrid, `color-mix()`, `light-dark()`, anchor positioning, `@starting-style`, scroll-driven animations, View Transitions
- Every modern feature has a **<img src="docs/assets/icons/compass.svg" width="16" height="16" alt="" align="absmiddle"> Browser support** note with a caniuse.com link

### <img src="docs/assets/icons/wrench.svg" width="19" height="19" alt="" align="absmiddle"> Practice Projects

Each project includes:
- Complete, working code
- Detailed teaching comments
- Step-by-step explanations
- README with learning objectives
- Extension ideas for practice

### <img src="docs/assets/icons/palette.svg" width="19" height="19" alt="" align="absmiddle"> Beautiful UI

- Modern Indigo documentation design system (`docs/assets/style.css`)
- Custom **Soft Flat Color SVG Icon Library** (`docs/assets/icons.js`, 84 `<fa-icon>` icons — works offline and on `file://` with zero external dependencies)
- Syntax-highlighted code blocks with copy-to-clipboard
- Responsive layout (works on mobile)
- Sidebar navigation that remembers its scroll position between lessons
- Instant **Quick Search (`Ctrl+K` / `/`)** Command Palette across all 69 lessons, 1111 sections, technical terms and 7 projects (with category filters, animated-lesson filter, keyboard navigation and recent history)
- Light and dark theme with zero-flash `<head>` initialization (no FOUC)
- Social preview cards (Open Graph & Twitter meta tags) across all lessons and projects

### <img src="docs/assets/icons/brain.svg" width="19" height="19" alt="" align="absmiddle"> Teaching-Focused Comments

All project code includes extensive comments explaining:
- **What** the code does
- **Why** it works that way
- **How** to use it
- **When** to use similar patterns
- Common mistakes and how to avoid them

## <img src="docs/assets/icons/compass.svg" width="22" height="22" alt="" align="absmiddle"> How to Use This Course

### For Self-Study

1. **Follow Sequentially**: Start with Week 1 and progress in order
2. **Read Actively**: Don't just read - type out the examples
3. **Complete Projects**: Do every practice project
4. **Experiment**: Modify examples to see what happens
5. **Build Your Own**: After each section, create your own projects

### For Teaching

1. **Use as Curriculum**: Follow the weekly structure
2. **Supplement Lessons**: Add live coding demonstrations
3. **Assign Projects**: Use practice projects as homework
4. **Extend Content**: Add your own examples and projects
5. **Review Progress**: Use the weekly curriculum and practice projects as milestones

### For Reference

1. **Quick Lookup**: Use sidebar navigation to find topics
2. **Code Examples**: Copy working code for your projects
3. **Best Practices**: Review comments for coding standards
4. **Troubleshooting**: See common mistakes sections

## <img src="docs/assets/icons/trophy.svg" width="22" height="22" alt="" align="absmiddle"> Learning Tips

### Effective Study Strategies

<img src="docs/assets/icons/check.svg" width="17" height="17" alt="" align="absmiddle"> **Do:**
- Write code by hand (don't just copy-paste)
- Take breaks every 25-30 minutes
- Explain concepts to someone else
- Build projects without looking at solutions first
- Use browser DevTools to inspect and debug
- Join coding communities for support

<img src="docs/assets/icons/cross.svg" width="17" height="17" alt="" align="absmiddle"> **Don't:**
- Rush through topics to finish quickly
- Skip the practice projects
- Copy code without understanding it
- Learn multiple topics simultaneously
- Get discouraged by errors (they're part of learning!)

### When You Get Stuck

1. **Read error messages carefully** - they often tell you exactly what's wrong
2. **Use console.log()** - print values to understand code flow
3. **Use browser DevTools** - inspect elements and debug JavaScript
4. **Search for solutions** - use MDN, Stack Overflow, official docs
5. **Take a break** - sometimes stepping away helps
6. **Ask for help** - use forums, Discord, or study groups

## <img src="docs/assets/icons/gear.svg" width="22" height="22" alt="" align="absmiddle"> Prerequisites

- **Computer**: Windows, Mac, or Linux
- **Browser**: Modern browser (Chrome, Firefox, Safari, Edge)
- **Text Editor**: VS Code (recommended), Sublime Text, or any code editor
- **No prior coding experience required!**

### Recommended VS Code Extensions

- **Live Server**: Launch local development server
- **Prettier**: Code formatter
- **ESLint**: JavaScript linter
- **Auto Rename Tag**: Rename paired HTML tags
- **Path Intellisense**: Autocomplete file paths

## <img src="docs/assets/icons/link.svg" width="22" height="22" alt="" align="absmiddle"> Additional Resources

### Documentation

- [MDN Web Docs](https://developer.mozilla.org/) - Comprehensive web development reference
- [W3Schools](https://www.w3schools.com/) - Beginner-friendly tutorials
- [React Documentation](https://react.dev/) - Official React docs
- [JavaScript.info](https://javascript.info/) - Modern JavaScript tutorial

### Practice Platforms

- [Frontend Mentor](https://www.frontendmentor.io/) - Real-world projects
- [Flexbox Froggy](https://flexboxfroggy.com/) - Learn Flexbox through games
- [Grid Garden](https://cssgridgarden.com/) - Learn CSS Grid through games
- [JavaScript30](https://javascript30.com/) - 30 day vanilla JS challenge

### Communities

- [freeCodeCamp](https://www.freecodecamp.org/) - Free courses and community
- [Dev.to](https://dev.to/) - Developer community and articles
- [Stack Overflow](https://stackoverflow.com/) - Q&A for developers
- [Reddit r/learnprogramming](https://reddit.com/r/learnprogramming) - Learning community

## <img src="docs/assets/icons/users.svg" width="22" height="22" alt="" align="absmiddle"> Contributing

This is an educational resource. If you'd like to contribute:

1. Fix typos or errors
2. Add more examples
3. Create additional projects
4. Improve documentation
5. Translate to other languages

## <img src="docs/assets/icons/file.svg" width="22" height="22" alt="" align="absmiddle"> License

This course is provided for educational purposes. You are free to:
- Use it for personal learning
- Share it with others
- Modify it for teaching
- Build upon it for your own projects

## <img src="docs/assets/icons/star.svg" width="22" height="22" alt="" align="absmiddle"> Acknowledgments

This course combines best practices from:
- Official documentation (MDN, React, etc.)
- Industry standards
- Real-world development experience
- Educational pedagogy
- Student feedback

## <img src="docs/assets/icons/mail.svg" width="22" height="22" alt="" align="absmiddle"> Questions or Feedback?

If you have questions or suggestions:
- Open an issue on GitHub
- Submit a pull request
- Reach out via email

---

**Happy Coding!** <img src="docs/assets/icons/sparkle.svg" width="17" height="17" alt="" align="absmiddle">

Remember: Every expert was once a beginner. Take your time, practice regularly, and don't be afraid to make mistakes. That's how we learn!

---

<div align="center">

Made with <img src="docs/assets/icons/heart.svg" width="16" height="16" alt="love" align="absmiddle"> for aspiring frontend developers

[Start Learning](./index.html) | [View Projects](./projects/) | [Documentation](./docs/)

</div>
