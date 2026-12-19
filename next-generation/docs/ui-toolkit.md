# Atlas UI toolkit

Atlas uses React 19, Next.js, Tailwind CSS 4, and an independent device theme palette.
The existing appearance system remains authoritative. No external registry is queried at runtime.

## Component sources (install individual components, not whole template collections)

- 21st.dev: choose a component and use its published `npx shadcn@latest add "https://21st.dev/r/author/component"` command (or the exact registry URL supplied by its page). Review the component's license and dependencies before importing. Some components require a membership.
- Aceternity UI: `npx shadcn@latest add @aceternity/<component>`
- Magic UI: `npx shadcn@latest add @magicui/<component>`

Run from next-generation/. Review generated files before committing; don't allow registry imports to overwrite globals.css or existing Atlas components without checking the diff. Prefer free components and no remote fonts, images, tracking, or external user-data calls. Components should use the existing --at-* theme variables and retain English/Chinese and keyboard accessibility.

## Runtime libraries

- `motion/react`: subtle interactions, with useReducedMotion or MotionConfig.
- `@react-three/fiber` with `three`: opt-in 3D scenes, lazy loaded in client components, with a static fallback for unsupported devices.
- `@rive-app/react-canvas`: vector animation player; supply a locally hosted, licensed .riv asset. No Rive project, animation asset, or paid account is needed just to install the runtime.

These are independent of the backend, authentication, memories, and shared data. Import individual components as needed; avoid bundling the entire visual stack on every page.
