/**
 * Browser ambient declarations for project-owned TypeScript sources.
 * Raw HTML imports arrive as strings; the website plan stays `unknown`
 * because the build-time parser, not this file, owns its schema.
 */

declare module '*?raw' {
  const content: string;
  export default content;
}

declare module 'virtual:workbench-site-plan' {
  const plan: unknown;
  export default plan;
}
