export default defineAppConfig({
  sgi: {
    appName: 'SGI',
    navItems: {
      estacionamento: {
        label: 'Estacionamento',
        description: 'Consulta de placas, proprietários e ocorrências.',
        to: '/estacionamento',
        order: 10,
        requiresAuth: true,
        children: [
          {
            label: 'Consulta de Veículos',
            shortLabel: 'Consulta',
            to: '/estacionamento',
            order: 1,
            exact: true,
          },
          {
            label: 'Proprietários & Veículos',
            shortLabel: 'Proprietários',
            to: '/estacionamento/proprietarios',
            order: 2,
          },
          {
            label: 'Ocorrências',
            to: '/estacionamento/ocorrencias',
            order: 3,
          },
        ],
      },
      // Próximas layers entram só aqui (ou no app/app.config.ts da própria layer)
    },
  },
})