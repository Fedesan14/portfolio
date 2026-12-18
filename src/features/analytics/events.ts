import type { Locale } from '../../lib/routing';
import type { ThemeMode } from '../theme/ThemeProvider';

export type SectionId =
  'hero' | 'about' | 'experience' | 'projects' | 'skills' | 'approach' | 'education' | 'contact';

// Event names and their allowed properties live together to preserve correlation.
export type AnalyticsEvents = {
  'linkedin-click': { source: 'hero' | 'contact' | 'footer' };
  'github-click': { source: 'hero' | 'contact' | 'footer' };
  'gmail-click': { source: 'hero' | 'contact' };
  'cv-download': { language: Locale };
  'project-open': { project: string };
  'project-demo-click': { project: string };
  'project-repository-click': { project: string };
  'article-open': { article: string };
  'language-change': { from: Locale; to: Locale };
  'section-view': { section: SectionId };
  'theme-change': { theme: ThemeMode };
};
export type AnalyticsEventArgs = {
  [Event in keyof AnalyticsEvents]: [event: Event, properties: AnalyticsEvents[Event]];
}[keyof AnalyticsEvents];
