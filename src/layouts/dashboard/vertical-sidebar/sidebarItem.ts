export interface menu {
  header?: string;
  title?: string;
  icon?: string;
  to?: string;
  rol?: number[];
  divider?: boolean;
  getURL?: boolean;
  chip?: string;
  chipColor?: string;
  chipVariant?: string;
  chipIcon?: string;
  children?: menu[];
  disabled?: boolean;
  type?: string;
  subCaption?: string;
}

const sidebarItem: menu[] = [
  // Sección Home/Inicio
  {
    title: 'Inicio',
    icon: 'custom-home-trend',
    to: '/',
    rol: [1, 2, 3, 4, 5, 6, 7, 8]
  },
  
  // Sección Contabilidad
  {
    title: 'Contabilidad',
    icon: 'custom-table',
    rol: [1, 2],
    children: [
      {
        title: 'Recaudación de Abonados',
        icon: 'custom-play',
        to: '/customer_collections',
        rol: [1, 2]
      },
      {
        title: 'Asiento Manual',
        icon: 'custom-plus',
        to: '/manual_asset/create',
        rol: [1, 2]
      },
      {
        title: 'Borrar Asientos',
        icon: 'custom-trash',
        to: '/assets/delete',
        rol: [1, 2]
      },
      {
        title: 'Carga de Remuneraciones',
        icon: 'custom-chevron-up',
        to: '/remuneration/create',
        rol: [1, 2]
      },
      {
        title: 'Asientos de Ingresos',
        icon: 'custom-chevron-up',
        to: '/subscriber_assets/create',
        rol: [1, 2]
      },
      {
        title: 'EERR',
        icon: 'custom-table',
        to: '/accounting-entries',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Abonados
  {
    title: 'Abonados',
    icon: 'custom-multi-users',
    to: '#',
    rol: [1, 2, 4],
    children: [
      {
        title: 'Aperturar Mes Abonados',
        icon: 'custom-calendar',
        to: '/open_customer_billing_period',
        rol: [1, 2]
      },
      {
        title: 'Boleta',
        icon: 'custom-receipt',
        to: '/customer_tickets',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Factura',
        icon: 'custom-invoice',
        to: '/customer_bills',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Notas de Crédito',
        icon: 'custom-credit-card',
        to: '/credit_notes',
        rol: [1, 2]
      },
      {
        title: 'Facturación Masiva',
        icon: 'custom-send',
        to: '/send_dtes',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Documentos
  {
    title: 'Documentos',
    icon: 'custom-document-2',
    to: '#',
    rol: [1, 2, 4],
    children: [
      {
        title: 'Contratos',
        icon: 'custom-story',
        to: '/contracts',
        rol: [1, 2]
      },
      {
        title: 'Iva',
        icon: 'custom-global',
        to: '/taxes',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Patente',
        icon: 'custom-document-upload',
        to: '/patents',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Cartola',
        icon: 'custom-payment-outline',
        to: '#',
        rol: [1, 2],
        children: [
          {
            title: 'Abonados',
            to: '/customer_bank_statements',
            rol: [1, 2]
          },
          {
            title: 'Depósitos',
            to: '/deposit_bank_statements',
            rol: [1, 2]
          }
        ]
      },
      {
        title: 'Transbank',
        icon: 'custom-star-bold',
        to: '/transbank_statements',
        rol: [1, 2],
      }
    ]
  },
  
  // Sección Recursos Humanos
  {
    title: 'Recursos Humanos',
    icon: 'custom-multi-users',
    to: '#',
    rol: [1, 2, 4],
    children: [
      {
        title: 'Honorarios',
        icon: 'custom-table',
        to: '/honoraries',
        rol: [1, 2, 4]
      }
    ]
  },
  
  // Sección Formularios
  {
    title: 'Formularios',
    icon: 'custom-document-text-outline',
    to: '#',
    rol: [1, 2],
    children: [
      {
        title: 'Monóxido de Carbono',
        icon: 'custom-warning-fill',
        to: '/carbon_monoxides',
        rol: [1, 2, 6]
      },
      {
        title: 'Fondo de Caja',
        icon: 'custom-info-circle',
        to: '/cash_reserves',
        rol: [1, 2]
      },
      {
        title: 'Demarcaciones',
        icon: 'custom-key-outline',
        to: '/demarcations',
        rol: [1, 2, 3]
      },
      {
        title: 'Pasantías',
        icon: 'custom-setup-outline',
        to: '#',
        rol: [1, 2, 5],
        children: [
          {
            title: 'Sucursales',
            to: '/interships',
            rol: [1, 2, 5],
          },
          {
            title: 'Trabajadores',
            to: '/employees_interships',
            rol: [1, 2, 4, 5],
          }
        ]
      }
    ]
  },

  // Siniestros (elemento separado para rol 4)
  {
    title: 'Siniestros',
    icon: 'custom-video-outline',
    to: '/sinisters',
    rol: [4]
  },
  
  // Sección Gestión
  {
    title: 'Gestión',
    icon: 'custom-setting-outline',
    to: '#',
    rol: [1, 2, 4],
    children: [
      {
        title: 'Depósitos',
        icon: 'custom-check-square-fill',
        to: '/deposits',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Rendiciones',
        icon: 'custom-report-fill',
        to: '/capitulations',
        rol: [1, 2, 4, 5]
      },
      {
        title: 'Pagar Rendiciones',
        icon: 'custom-dollar-square',
        to: '/total_accepted_capitulations',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Encuestas
  {
    title: 'Encuestas',
    icon: 'custom-file-text-outline',
    to: '/surveys',
    rol: [1, 2, 4, 7]
  },
  
  // Sección Mantención Preventiva
  {
    title: 'Mantenciones',
    icon: 'custom-paper-clip-outline',
    to: '/maintenance/preventive',
    rol: [1, 2, 8]
  },
  
  // Sección Inventario
  {
    title: 'Inventario',
    icon: 'custom-folder-outline',
    to: '#',
    rol: [1, 2],
    children: [
      {
        title: 'Kardex',
        icon: 'custom-database-outline',
        to: '/inventory/kardex',
        rol: [1, 2]
      },
      {
        title: 'Movimientos',
        icon: 'custom-shapes',
        to: '/inventory/movements',
        rol: [1, 2]
      },
      {
        title: 'Productos',
        icon: 'custom-folder-outline',
        to: '/inventory/products',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Track
  {
    title: 'Track',
    icon: 'custom-eye',
    to: '#',
    rol: [1, 2, 3, 4],
    children: [
      {
        title: 'Emitidas',
        icon: 'custom-info-circle',
        to: '/created_subscriber_tickets_bills',
        rol: [1, 2, 3, 4]
      },
      {
        title: 'Recibidas',
        icon: 'custom-circle-check-outline',
        to: '/received_tributary_documents',
        rol: [1, 2]
      },
      {
        title: 'Por Confirmar',
        icon: 'custom-eye',
        to: '/review_dte_payments',
        rol: [1, 2]
      },
      {
        title: 'Pago de Facturas',
        icon: 'custom-calculator',
        to: '/pay_received_tributary_documents',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Resumenes
  {
    title: 'Resumenes',
    icon: 'custom-dollar-fill',
    to: '#',
    rol: [1, 2, 4],
    children: [
      {
        title: 'Recaudaciones',
        icon: 'custom-dollar-fill',
        to: '/collections',
        rol: [1, 2, 4]
      },
      {
        title: 'Detalle Recaudaciones',
        icon: 'custom-dollar-circle-outline',
        to: '/collection_details',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Informe
  {
    title: 'Informe',
    icon: 'custom-report-fill',
    to: '#',
    rol: [1, 2],
    children: [
      {
        title: 'Cantidad de Folios',
        icon: 'custom-notification',
        to: '/folio_quantity',
        rol: [1, 2]
      },
      {
        title: 'Última Act. Venta',
        icon: 'custom-notification',
        to: '/latest_update_cashier',
        rol: [1, 2]
      }
    ]
  },
  
  // Sección Datos Maestros
  {
    title: 'Datos Maestros',
    icon: 'custom-database-outline',
    to: '#',
    rol: [1, 2, 4, 5],
    children: [
      {
        title: 'Sucursales',
        icon: 'custom-flag',
        to: '/branch_offices',
        rol: [1, 2]
      },
      {
        title: 'Cajas',
        icon: 'custom-setup-outline',
        to: '/cashiers',
        rol: [1, 2]
      },
      {
        title: 'Tipos de Cuentas',
        icon: 'custom-history',
        to: '/expense_types',
        rol: [1, 2]
      },
      {
        title: 'Detalle de Grupos',
        icon: 'custom-history',
        to: '/group_details',
        rol: [1, 2]
      },
      {
        title: 'Etiquetas',
        icon: 'custom-tag',
        to: '/tags',
        rol: [1, 2]
      },
      {
        title: 'Clientes',
        icon: 'custom-user-circle-add',
        to: '/customers',
        rol: [1, 2]
      },
      {
        title: 'Usuarios',
        icon: 'custom-multi-users',
        to: '/users',
        rol: [1, 2]
      },
      {
        title: 'CAF',
        icon: 'custom-code',
        to: '/caf_machine_tickets',
        rol: [1, 2]
      },
      {
        title: 'Solicitar Folios',
        icon: 'custom-plus',
        to: '/folios/request',
        rol: [1, 2]
      },
      {
        title: 'Datos Transbank',
        icon: 'custom-credit-card-outline',
        to: '/transbank_data',
        rol: [1, 2, 4]
      },
      {
        title: 'Configuración',
        icon: 'custom-setting-outline',
        to: '/settings',
        rol: [1, 2, 5]
      },
      {
        title: 'Cuenta Bancaria',
        icon: 'custom-payment-outline',
        to: '/bank_account_user',
        rol: [4]
      }
    ]
  },

  // JIS Reportes
  {
    title: 'JIS Reportes',
    icon: 'custom-link',
    to: 'https://jisreportes.com/',
    getURL: true,
    rol: [1, 2, 3, 4]
  }
];

export default sidebarItem;
