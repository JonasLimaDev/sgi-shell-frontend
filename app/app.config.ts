// sgi-shell-frontend/app/app.config.ts
export default defineAppConfig({
  sgi: {
    appName: 'SGI',
    navItems: {
      // `home` já é herdado do Core; defina `home: false` se quiser ocultá-lo
      estacionamento: {
        label: 'Estacionamento',
        to: '/estacionamento',
        order: 10,
        requiresAuth: true,
        // opcionais:
        // requiredGroup: 'Estacionamento',
        // requiredPermission: 'estacionamento.view_veiculo',
      },
      // Futuras aplicações entram apenas aqui:
      // estoque: {
      //   label: 'Estoque',
      //   to: '/estoque',
      //   order: 20,
      //   requiresAuth: true,
      // },
    },
  },
})