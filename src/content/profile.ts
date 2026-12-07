export type Localized<T> = { es: T; en: T };
export const professional = {
  name: 'Federico Sanchez',
  title: 'Software Engineer',
  startedAt: '2022-04-01',
  linkedin: 'https://www.linkedin.com/in/federico-sanchez-a48669b9/',
  github: 'https://github.com/Fedesan14',
  engineeringStartedAt: '2019-01-01',
  expectedGraduation: '2027-07-01',
};
// Squad labels are generalized. Restricted metrics, API names and roadmaps stay out of client source.
export const career = [
  {
    date: '2026-10-01',
    end: null,
    role: 'Technical Owner',
    acting: true,
    title: { es: 'Canales digitales · app empresas', en: 'Digital channels · business app' },
    text: {
      es: 'Acompaño a cinco ingenieros de Android, iOS y backend. Planifico sprints con el Product Owner, alineando objetivos del equipo y la organización. Identifico riesgos, doy feedback y sigo desarrollando.',
      en: 'I support five Android, iOS and backend engineers. I plan sprints with the Product Owner, aligning team and organizational goals. I identify risks, share feedback and continue developing.',
    },
    detail: {
      es: 'El diseño técnico es colaborativo. Busco dar autonomía y protagonismo al equipo, con conversaciones individuales y una mirada general hacia la modernización de la arquitectura.',
      en: 'Technical design is collaborative. I aim to give the team autonomy and ownership, through individual conversations and a general focus on architectural modernization.',
    },
    tech: ['Android / iOS / backend', 'Scrum', 'Feedback'],
  },
  {
    date: '2024-11-01',
    end: '2026-10-01',
    role: 'Senior Software Engineer',
    acting: true,
    title: {
      es: 'Banca empresas · evolución del canal',
      en: 'Business banking · channel evolution',
    },
    text: {
      es: 'Analicé, diseñé y desarrollé funcionalidades web y móviles desde backend, con foco en estabilidad y experiencia del cliente. Participé en soporte, guardias activas y capacitaciones.',
      en: 'I analyzed, designed and developed backend features for web and mobile channels, focusing on stability and customer experience. I contributed to support, on-call work and training.',
    },
    detail: {
      es: 'Durante unos seis meses trabajé en centralizar las autorizaciones de productos, junto con arquitectura, UX, desarrollo y negocio. Negociamos el alcance y la implementación terminó sin incidentes reportados. La mejora del canal fue un logro colectivo.',
      en: 'For around six months I worked on centralizing product authorizations with architecture, UX, development and business teams. We negotiated the scope and completed the implementation with no reported incidents. Improvements to the channel were a collective achievement.',
    },
    tech: ['Java', 'Spring Boot', 'Oracle', 'MongoDB'],
  },
  {
    date: '2024-01-01',
    end: '2024-11-01',
    role: 'Software Engineer',
    acting: false,
    title: { es: 'Seguridad y prevención de fraude', en: 'Security and fraud prevention' },
    text: {
      es: 'Desarrollé soluciones backend e integraciones con motores de riesgo. Asumí ownership de un proyecto y la comunicación con negocio, facilité ceremonias Scrum e introduje code review.',
      en: 'I developed backend solutions and risk-engine integrations. I took ownership of a project and business communication, facilitated Scrum ceremonies and introduced code review.',
    },
    detail: {
      es: 'Esta etapa amplió mi mirada sobre las necesidades del negocio y el valor de revisar decisiones con otros. En julio de 2024 pasé formalmente a Semi Senior Software Engineer.',
      en: 'This stage broadened my understanding of business needs and the value of reviewing decisions with others. In July 2024 I formally moved to Semi Senior Software Engineer.',
    },
    tech: ['Java', 'Spring Boot', 'MongoDB', 'Oracle'],
  },
  {
    date: '2022-10-01',
    end: '2024-01-01',
    role: 'Software Engineer',
    acting: false,
    title: { es: 'Personalización y comunicación', en: 'Personalization and communication' },
    text: {
      es: 'Desarrollé servicios backend de navegación personalizada, búsqueda y comunicación con clientes. Participé en soporte y guardias y documenté un sistema existente después de comprenderlo de forma autónoma.',
      en: 'I developed backend services for personalized navigation, search and customer communication. I contributed to support and on-call work, and documented an existing system after independently learning how it worked.',
    },
    detail: {
      es: 'Comencé como Trainee y en julio de 2023 pasé formalmente a Junior Software Engineer. Aprendí a moverme en sistemas existentes y a compartir el conocimiento que iba construyendo.',
      en: 'I started as a Trainee and formally moved to Junior Software Engineer in July 2023. I learned to navigate existing systems and share the knowledge I gained.',
    },
    tech: ['Java', 'Kotlin', 'Spring Boot', 'MongoDB', 'Oracle', 'Docker', 'Jira'],
  },
  {
    date: '2022-04-01',
    end: '2022-08-01',
    role: 'Trainee Software Engineer',
    acting: false,
    title: { es: 'El comienzo · bootcamp backend', en: 'The beginning · backend bootcamp' },
    text: {
      es: 'Cuatro meses de formación en Git, Java, Spring Boot y MySQL. Construimos un ecommerce en un equipo de cuatro, con pair programming y apoyo entre compañeros.',
      en: 'Four months learning Git, Java, Spring Boot and MySQL. We built an ecommerce application as a team of four, with pair programming and mutual support.',
    },
    detail: {
      es: 'Una primera experiencia para aprender a desarrollar en equipo y entender el valor de ayudar a otros mientras aprendemos.',
      en: 'An early opportunity to develop as a team and understand the value of helping others while learning.',
    },
    tech: ['Java', 'Spring Boot', 'MySQL', 'Git'],
  },
];
export const progressions = [
  { date: '2022-04-01', role: 'Trainee' },
  { date: '2023-07-01', role: 'Junior' },
  { date: '2024-07-01', role: 'Semi Senior' },
  { date: '2024-11-01', role: 'Senior · Acting' },
  { date: '2026-10-01', role: 'Technical Owner · Acting' },
];
export const capabilities: { title: Localized<string>; text: Localized<string>; tags: string[] }[] =
  [
    {
      title: { es: 'Backend y arquitectura', en: 'Backend & architecture' },
      text: {
        es: 'Mi trabajo principal: servicios que responden a necesidades reales, con responsabilidades claras y espacio para evolucionar.',
        en: 'My main area of work: services that address real needs, with clear responsibilities and room to evolve.',
      },
      tags: [
        'Java',
        'Kotlin',
        'Spring Boot',
        'Spring Security',
        'Hibernate / JPA',
        'Express',
        'REST / SOAP',
        'Microservices',
        'Events',
        'SOLID',
        'Design patterns',
        'Layers',
        'Distributed systems',
        'Monoliths',
      ],
    },
    {
      title: { es: 'Web y datos', en: 'Web & data' },
      text: {
        es: 'Experiencia en interfaces web y PWA con JavaScript y TypeScript. Python fue una experiencia académica breve; no desarrollo móvil nativo.',
        en: 'Experience with web interfaces and PWAs using JavaScript and TypeScript. My Python experience was brief and academic; I do not develop native mobile apps.',
      },
      tags: [
        'React',
        'TypeScript',
        'JavaScript',
        'PWA',
        'Oracle',
        'MySQL',
        'PostgreSQL',
        'MongoDB',
        'Redis',
      ],
    },
    {
      title: { es: 'Infraestructura y calidad', en: 'Infrastructure & quality' },
      text: {
        es: 'Administro mi servidor. En el trabajo uso OpenShift y pipelines de GitHub mantenidos por DevOps. Busco pruebas útiles, observabilidad y revisión de código; hago pruebas de estrés ocasionales.',
        en: 'I manage my own server. At work I use OpenShift and GitHub pipelines maintained by DevOps. I focus on useful tests, observability and code review, with occasional stress testing.',
      },
      tags: [
        'Docker',
        'Coolify',
        'Traefik',
        'Cloudflare / R2',
        'OpenShift',
        'Unit / integration tests',
        'SonarQube',
        'Grafana',
        'Dynatrace',
        'Code review',
      ],
    },
    {
      title: { es: 'Colaboración e IA', en: 'Collaboration & AI' },
      text: {
        es: 'Uso IA como apoyo al desarrollo, con revisión y criterio propio. Mi experiencia es con herramientas de desarrollo, no con integración de modelos en productos.',
        en: 'I use AI to support development, with review and independent judgment. My experience is with development tools, not integrating models into products.',
      },
      tags: ['Codex', 'Devin', 'Claude', 'Scrum', 'Kanban', 'Git', 'Jira', 'Pair programming'],
    },
  ];
export const security = {
  practical: [
    'JWT',
    'Basic',
    'MFA / 2FA',
    'OTP / TOTP',
    'WebAuthn',
    'RBAC',
    'API keys',
    'CORS',
    'SQL injection prevention',
    'Rate limiting',
    'Secure cookies',
    'Password hashing',
    'TLS',
    'Certificates',
    'Secrets',
    'SCA / SAST / DAST',
    'Least privilege',
    'Security by Design',
    'Remediation',
    'Auditing',
  ],
  theoretical: [
    'OAuth 2.0',
    'Sessions',
    'CSRF',
    'XSS',
    'Validation / sanitization',
    'OWASP Top 10',
    'Salt',
    'Digital signatures',
    'STRIDE',
  ],
};
export const principles: {
  title: Localized<string>;
  text: Localized<string>;
  icon: 'people' | 'compass' | 'message' | 'shield';
}[] = [
  {
    icon: 'people',
    title: { es: 'Autonomía con equipo', en: 'Autonomy with support' },
    text: {
      es: 'Confío en el criterio técnico de los ingenieros. Diseño con otros y busco que cada persona tenga desafíos, apoyo y protagonismo.',
      en: 'I trust engineers’ technical judgment. I design with others and aim to give each person challenges, support and ownership.',
    },
  },
  {
    icon: 'message',
    title: { es: 'Conversaciones honestas', en: 'Honest conversations' },
    text: {
      es: 'El feedback va en ambas direcciones. Las reuniones uno a uno, la mediación y la búsqueda de consensos ayudan a crecer con confianza.',
      en: 'Feedback goes both ways. One-to-one meetings, mediation and seeking agreement help us grow with trust.',
    },
  },
  {
    icon: 'compass',
    title: { es: 'Aprender mientras hacemos', en: 'Learning as we build' },
    text: {
      es: 'Alineo el crecimiento profesional con los objetivos del equipo. Uso retrospectivas, pruebas y code review para aprender de los errores propios y ajenos.',
      en: 'I align professional growth with team goals. I use retrospectives, tests and code review to learn from my own mistakes and those of others.',
    },
  },
  {
    icon: 'shield',
    title: { es: 'Decisiones con contexto', en: 'Decisions with context' },
    text: {
      es: 'La seguridad y las necesidades del negocio guían las decisiones. Busco soluciones que el equipo entienda, pueda sostener y pueda mejorar.',
      en: 'Security and business needs guide decisions. I look for solutions the team understands, can maintain and can improve.',
    },
  },
];
export const education = [
  {
    date: '2019 — 2027',
    title: { es: 'Ingeniería en Sistemas de Información', en: 'Information Systems Engineering' },
    place: 'UTN · Facultad Regional Villa María',
    note: {
      es: 'Etapa final. Graduación estimada a mediados de 2027.',
      en: 'Final stage. Expected graduation in mid-2027.',
    },
    current: true,
  },
  {
    date: '2025',
    title: { es: 'Analista en Sistemas de Información', en: 'Information Systems Analyst' },
    place: 'UTN · Facultad Regional Villa María',
    note: { es: 'Título obtenido. Tesis: SlotApp.', en: 'Degree earned. Thesis: SlotApp.' },
    current: false,
  },
  {
    date: null,
    title: { es: 'Técnico Electrónico', en: 'Electronics Technician' },
    place: 'I.P.E.T. 49 · Domingo Faustino Sarmiento',
    note: {
      es: 'Reconocimientos grupales en olimpiadas provinciales y nacionales de electrónica.',
      en: 'Team recognition in provincial and national electronics olympiads.',
    },
    current: false,
  },
];
