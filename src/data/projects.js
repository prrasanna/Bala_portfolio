import projectCommerce from '../assets/images/project-commerce.svg';
import projectAnalytics from '../assets/images/project-analytics.svg';
import projectTasks from '../assets/images/project-tasks.svg';
import projectApi from '../assets/images/project-api.svg';

export const projects = [
  {
    id: 'commerce-platform',
    title: 'Full Stack E-Commerce Storefront & Cart Engine',
    summary:
      'Responsive storefront with category filtering, persistent cart state, secure checkout API, and order management views.',
    tags: ['React', 'Node.js', 'PostgreSQL'],
    image: projectCommerce,
    imageAlt:
      'Mockup preview of a forest-green and amber full-stack e-commerce storefront and mobile checkout interface',
    repoUrl: 'https://github.com/balaprasannamohan',
    liveUrl: '#contact',
  },
  {
    id: 'analytics-dashboard',
    title: 'SaaS Operations & Analytics Web Dashboard',
    summary:
      'Multi-view dashboard featuring KPI summaries, interactive reporting charts, role-based access, and responsive tables.',
    tags: ['React', 'REST API', 'CSS3'],
    image: projectAnalytics,
    imageAlt:
      'Mockup preview of a SaaS analytics dashboard showing charts, KPI cards, and sidebar navigation',
    repoUrl: 'https://github.com/balaprasannamohan',
    liveUrl: '#contact',
  },
  {
    id: 'sprint-tracker',
    title: 'Collaborative Sprint & Kanban Task Manager',
    summary:
      'Keyboard-friendly workflow board supporting status columns, sprint filtering, real-time updates, and validation.',
    tags: ['JavaScript', 'Express', 'Testing'],
    image: projectTasks,
    imageAlt:
      'Mockup preview of a three-column collaborative Kanban sprint task board web application',
    repoUrl: 'https://github.com/balaprasannamohan',
    liveUrl: '#contact',
  },
  {
    id: 'webhook-portal',
    title: 'Developer API Reference & Webhook Monitor',
    summary:
      'Documentation hub and endpoint inspector displaying request schemas, payload examples, and delivery status trends.',
    tags: ['Node.js', 'Webhooks', 'Accessibility'],
    image: projectApi,
    imageAlt:
      'Mockup preview of a developer API reference portal with dark code pane and delivery status chart',
    repoUrl: 'https://github.com/balaprasannamohan',
    liveUrl: '#contact',
  },
];
