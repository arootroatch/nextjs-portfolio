/*
 * Technology logos for tags, shared by the home page and the blog.
 * Logos come from simple-icons (single-path SVGs, rendered in currentColor).
 * Tags without a logo (e.g. "Algorithms") render as plain text chips.
 */
import {
  siClojure, siOpenjdk, siJavascript, siTypescript, siReact, siPostgresql, siIntellijidea,
  siGit, siKubernetes, siDocker, siPython, siRuby, siMongodb, siJunit5, siAstro, siNodedotjs,
  siQuickbooks, siStripe, siRedis, siGraphql, siHtml5, siCss, siJira, siNetlify, siVercel,
} from 'simple-icons';

type Icon = { path: string; title: string };

const logos: Record<string, Icon> = {
  clojure: siClojure,
  clojurescript: siClojure,
  java: siOpenjdk,
  junit: siJunit5,
  javascript: siJavascript,
  typescript: siTypescript,
  react: siReact,
  reagent: siReact,
  sql: siPostgresql,
  postgresql: siPostgresql,
  intellij: siIntellijidea,
  git: siGit,
  kubernetes: siKubernetes,
  docker: siDocker,
  python: siPython,
  ruby: siRuby,
  mongodb: siMongodb,
  astro: siAstro,
  'node.js': siNodedotjs,
  quickbooks: siQuickbooks,
  stripe: siStripe,
  redis: siRedis,
  graphql: siGraphql,
  html: siHtml5,
  css: siCss,
  jira: siJira,
  netlify: siNetlify,
  vercel: siVercel,
};

export function techIcon(tag: string): Icon | undefined {
  return logos[tag.trim().toLowerCase()];
}

export function slugifyTag(tag: string): string {
  return tag.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
