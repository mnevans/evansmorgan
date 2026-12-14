export const projects = [
  {
    id: 'canvas', slug: 'discover-mode', category: 'PRODUCT STRATEGY / ACTIVATION', name: 'Experience the power before commitment',
    product: 'Photoshop on the web', description: 'Reimagining how people discover Photoshop through hands-on exploration, guided learning, and a more meaningful path from curiosity to customer.',
    color: 'green',
  },
  {
    id: 'guide', slug: 'quick-skill-guide', category: 'IN-PRODUCT LEARNING / SYSTEMS', name: 'Less searching,\nmore creating',
    product: 'Quick skill guide', description: 'Partnering with Data Science to design outcome-based learning that turns new skills into lasting editing habits.',
    color: 'purple',
  },
  {
    id: 'home', slug: 'cross-app-home', category: 'ECOSYSTEM STRATEGY / CORE PRODUCT', name: 'Your creative\nlaunchpad',
    product: 'Cross-app home', description: 'Leading a shared home approach across pro desktop apps, balancing business goals with what pros need to get to work.',
    color: 'orange',
  },
] as const;

export type Project = (typeof projects)[number];
export const projectHref = (project: Project) => `/work/${project.slug}/`;
