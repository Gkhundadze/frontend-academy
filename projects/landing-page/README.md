# Landing Page Project

A responsive product landing page using HTML, CSS, Flexbox, and Grid.

> **Reference solution included.** Open `index.html` in a browser to see a finished example (`index.html`, `style.css`, `script.js`). Try building your own version from the requirements below first, then compare.

## Learning Objectives

- Semantic HTML5 page structure and landmarks
- CSS Flexbox for navigation and action bars
- CSS Grid for responsive multi-column card layouts
- Mobile-first responsive design with media queries
- CSS Custom Properties (variables) and automatic dark-mode tokens
- Interactive mobile navigation and accessible email sign-up validation

## Project Requirements

Create a complete landing page with:

1. **Header/Navigation**
   - Logo
   - Navigation menu (responsive)
   - Call-to-action button

2. **Hero Section**
   - Large heading
   - Subheading/description
   - Hero image or background
   - Primary CTA button

3. **Features Section**
   - 3-6 feature cards
   - Icons or images
   - Brief descriptions

4. **Testimonials** (optional)
   - Customer quotes
   - Names and photos

5. **Footer**
   - Social media links
   - Copyright notice
   - Additional links

## Design Requirements

- Mobile-first responsive design
- Clean, modern aesthetic
- Consistent color scheme
- Proper typography hierarchy
- Smooth animations/transitions

## Technologies

- HTML5 (semantic landmarks, accessible form attributes)
- CSS3 (Flexbox, Grid, Custom Properties, `prefers-color-scheme`, smooth scroll)
- Vanilla JavaScript (mobile menu toggle and email validation)

## Setup Instructions

1. Create a new folder for your version (keep the reference solution for comparing)
2. Create `index.html` file
3. Create `style.css` and `script.js`
4. Create `assets/` folder for images
5. Open `index.html` in browser

## Reference Solution Structure

```
landing-page/
├── index.html    # Semantic structure: header, hero, features, pricing, reviews, sign-up, footer
├── style.css     # Mobile-first layout with Flexbox, Grid, custom properties and dark mode
├── script.js     # Mobile menu toggle, email validation, footer year
└── README.md     # This file
```

## Extension Ideas

- Add a Monthly / Annual billing toggle that updates the pricing cards dynamically
- Add an interactive FAQ section using native `<details>` / `<summary>` accordions
- Add a manual Light / Dark theme toggle override (on top of `prefers-color-scheme`)
- Add scroll-triggered entrance animations (respecting `prefers-reduced-motion`)
- Build an interactive feature comparison table or testimonial filter

## Resources

- [MDN: Responsive Design](https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design)
- [CSS Tricks: Flexbox Guide](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)
- [CSS Tricks: Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)
