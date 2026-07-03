# Bugfix Requirements Document

## Introduction

The ShieldPay homepage (`packages/nextjs/app/page.tsx`) has critical layout issues causing text overlapping, excessive dead space, and misaligned content containers. These issues severely impact readability and visual consistency, creating a poor user experience. This bugfix addresses spacing, alignment, and container positioning problems across three major sections: the Features section, the How It Works section, and the feature cards grid.

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN the Features section renders THEN the section title "Built for private payments" directly overlaps with its subheading text ("The first token distribution platform...") making the subtitle difficult or impossible to read

1.2 WHEN the How It Works section renders THEN the heading "Three steps to private payments" is positioned with almost no vertical breathing room underneath the feature cards above it, causing text to visually collide with card borders

1.3 WHEN the homepage sections render THEN there is a massive empty vertical gap between the hero section ("Distributions...") and the "Built for private payments" section, forcing users to scroll through excessive void space

1.4 WHEN the three feature cards (Fully encrypted allocations, Recipient-controlled reveal, One-transaction batch scale) render THEN they are pushed to the left side of the screen rather than being centered or balanced across the grid, creating an uneven bottom-heavy appearance

### Expected Behavior (Correct)

2.1 WHEN the Features section renders THEN the system SHALL display the section title "Built for private payments" with adequate vertical spacing (at least 1rem / 16px) separating it from the subheading text below, ensuring full readability

2.2 WHEN the How It Works section renders THEN the system SHALL position the heading "Three steps to private payments" with sufficient top padding (at least 3-4rem / 48-64px) from the feature cards above, creating clear visual separation

2.3 WHEN homepage sections render THEN the system SHALL maintain consistent vertical spacing between sections using standardized padding values (e.g., `py-14 sm:py-24` or similar) instead of arbitrary large margins, eliminating excessive dead space

2.4 WHEN the three feature cards render THEN the system SHALL center them horizontally using proper Flexbox/Grid centering techniques (e.g., `justify-content: center` or `grid-template-columns: repeat(3, 1fr)`) to create balanced visual distribution

### Unchanged Behavior (Regression Prevention)

3.1 WHEN any other homepage sections render (Hero, Stats Strip, CTA Banner, Footer) THEN the system SHALL CONTINUE TO maintain their current layout and spacing without modification

3.2 WHEN the page is viewed on mobile devices (responsive breakpoints) THEN the system SHALL CONTINUE TO apply responsive classes and breakpoints as currently defined

3.3 WHEN hover states are triggered on interactive elements (buttons, cards, links) THEN the system SHALL CONTINUE TO display existing hover animations and transitions without changes

3.4 WHEN the page content loads THEN the system SHALL CONTINUE TO render all Framer Motion animations (`motion.div` components) with their current animation configurations

3.5 WHEN gradient backgrounds, glass effects, and visual styling are rendered THEN the system SHALL CONTINUE TO apply all existing color schemes, shadows, borders, and backdrop filters without modification
