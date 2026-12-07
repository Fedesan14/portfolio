import type { ProjectMeta } from '../../content/schema';
export function filterProjects(projects: ProjectMeta[], category: string, status: string) {
  return projects.filter(
    (project) =>
      (category === 'all' || project.category === category) &&
      (status === 'all' || project.status === status),
  );
}
