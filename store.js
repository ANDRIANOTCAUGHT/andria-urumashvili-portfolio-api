import { projects as seedProjects, skills as seedSkills, user as seedUser } from './data.js'

// In-memory მონაცემთა საცავი (CRUD ცვლის ამ ობიექტს)
export const db = {
  user: { ...seedUser },
  projects: seedProjects.map((project) => ({ ...project, stack: [...project.stack] })),
  skills: seedSkills.map((skill) => ({ ...skill })),
}

export function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
}
