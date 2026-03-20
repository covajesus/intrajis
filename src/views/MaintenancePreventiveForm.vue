<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import SignaturePad from '@/components/shared/SignaturePad.vue';

const router = useRouter();

const userRut = localStorage.getItem('userRut');
const userRole = parseInt(localStorage.getItem('rolId') || '0', 10);
const allowedRuts = ['27141399-8', '22222222-2', '10033721-5'];

const forceLogout = () => {
  localStorage.clear();
  router.push('/auth/login1');
};

const canAccessMaintenance = () => {
  // El rol 8 siempre tiene acceso sin verificar RUT
  if (userRole === 8) return true;
  if (!userRut) return false;
  return allowedRuts.includes(userRut);
};

const page = ref({ title: 'Crear Mantención Preventiva' });
const breadcrumbs = ref([
  { title: 'Formularios', disabled: false, href: '#' },
  { title: 'Mantenciones', disabled: false, href: '/maintenance/preventive' },
  { title: 'Crear', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const alertMessage = ref('');
const successMessage = ref('');
const branch_offices = ref([]);

const formData = ref({
  branch_office_id: null as number | null,
  address: '',
  maintenance_date: '',
  technician_name: '',
  manager_name: '',
  // Sección 1: Expendedora de Ticket
  section1: {
    external_cleaning: null as number | null,
    printer_cleaning: null as number | null,
    sensor_review: null as number | null,
    print_verification: null as number | null,
    paper_stock_review: null as number | null,
    ticket_emission_test: null as number | null,
    electrical_network_review: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 2: Barrera de Acceso
  section2: {
    interior_cleaning: null as number | null,
    arm_structure_review: null as number | null,
    bolts_anchors_adjustment: null as number | null,
    open_close_test: null as number | null,
    loop_review: null as number | null,
    motor_lubrication: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 3: Validadora de Ticket
  section3: {
    reader_cleaning: null as number | null,
    code_qr_reading_test: null as number | null,
    button_status: null as number | null,
    network_connection_review: null as number | null,
    subscriber_card_test: null as number | null,
    server_communication_verification: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 4: Barrera de Salida
  section4: {
    cabinet_cleaning: null as number | null,
    arm_review: null as number | null,
    automatic_opening_test: null as number | null,
    magnetic_loop_review: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 5: Caja de Pago Manual
  section5: {
    equipment_cleaning: null as number | null,
    receipt_printer_test: null as number | null,
    money_drawer_review: null as number | null,
    pos_transbank_klap_test: null as number | null,
    system_connection_verification: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 6: Caja de Pago Automática / Autoservicio
  section6: {
    touch_screen_cleaning: null as number | null,
    ticket_reader_test: null as number | null,
    bank_card_reader_test: null as number | null,
    banknote_coin_acceptance_test: null as number | null,
    change_return_verification: null as number | null,
    printer_review: null as number | null,
    bill_to_bill_review: null as number | null,
    safes_review: null as number | null,
    observations: {} as Record<string, string>
  },
  // Sección 7: Sistema General
  section7: {
    server_operational: null as number | null,
    equipment_communication: null as number | null,
    lpr_camera_functioning: null as number | null,
    ups_operational: null as number | null,
    electrical_panel_reviewed: null as number | null,
    network_status: null as number | null,
    signage_good_condition: null as number | null,
    observations: {} as Record<string, string>
  },
  // Campos adicionales
  detected_failures: '',
  corrective_actions: '',
  technician_signature: '' as string,
  manager_signature: '' as string
});

const checkboxOptions = [
  { value: 1, label: 'Sí' },
  { value: 2, label: 'No' },
  { value: 3, label: 'N/A' }
];

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getBranchOfficeAddress = () => {
  const selected = branch_offices.value.find((office: any) => office.id === formData.value.branch_office_id) as any;
  if (selected) {
    formData.value.address = selected.address || '';
  }
};

// Función para validar todos los campos obligatorios
const validateForm = (): string | null => {
  // Validaciones básicas
  if (!formData.value.branch_office_id) {
    return 'Debe seleccionar una sucursal';
  }

  if (!formData.value.maintenance_date) {
    return 'Debe seleccionar una fecha de mantención';
  }

  if (!formData.value.address || formData.value.address.trim() === '') {
    return 'Debe ingresar la dirección';
  }

  if (!formData.value.technician_name || formData.value.technician_name.trim() === '') {
    return 'Debe ingresar el nombre del técnico';
  }

  if (!formData.value.manager_name || formData.value.manager_name.trim() === '') {
    return 'Debe ingresar el nombre del encargado o colaborador';
  }

  // Validar firmas
  if (!formData.value.technician_signature || formData.value.technician_signature.trim() === '') {
    return 'Debe registrar la firma del técnico';
  }

  if (!formData.value.manager_signature || formData.value.manager_signature.trim() === '') {
    return 'Debe registrar la firma del encargado o colaborador';
  }

  // Validar detalles de fallas y acciones correctivas
  if (!formData.value.detected_failures || formData.value.detected_failures.trim() === '') {
    return 'Debe ingresar el detalle de fallas detectadas';
  }

  if (!formData.value.corrective_actions || formData.value.corrective_actions.trim() === '') {
    return 'Debe ingresar las acciones correctivas';
  }

  // Validar checkboxes de Sección 1: Expendedora de Ticket
  const section1Items = [
    { field: 'external_cleaning', name: 'Limpieza exterior del equipo' },
    { field: 'printer_cleaning', name: 'Limpieza impresora' },
    { field: 'sensor_review', name: 'Revisión sensores' },
    { field: 'print_verification', name: 'Verificación impresión correcta' },
    { field: 'paper_stock_review', name: 'Revisión stock papel' },
    { field: 'ticket_emission_test', name: 'Prueba emisión ticket' },
    { field: 'electrical_network_review', name: 'Revisión conexión eléctrica y red' }
  ];

  for (const item of section1Items) {
    if (formData.value.section1[item.field as keyof typeof formData.value.section1] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 1)`;
    }
  }

  // Validar checkboxes de Sección 2: Barrera de Acceso
  const section2Items = [
    { field: 'interior_cleaning', name: 'Limpieza Interior' },
    { field: 'arm_structure_review', name: 'Revisión brazo y estructura' },
    { field: 'bolts_anchors_adjustment', name: 'Ajuste pernos y anclajes' },
    { field: 'open_close_test', name: 'Prueba apertura/cierre' },
    { field: 'loop_review', name: 'Revisión Loop' },
    { field: 'motor_lubrication', name: 'Lubricación motor' }
  ];

  for (const item of section2Items) {
    if (formData.value.section2[item.field as keyof typeof formData.value.section2] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 2)`;
    }
  }

  // Validar checkboxes de Sección 3: Validadora de Ticket
  const section3Items = [
    { field: 'reader_cleaning', name: 'Limpieza lector' },
    { field: 'code_qr_reading_test', name: 'Prueba lectura código / QR' },
    { field: 'button_status', name: 'Estado botón' },
    { field: 'network_connection_review', name: 'Revisión conexión red' },
    { field: 'subscriber_card_test', name: 'Prueba tarjeta abonados' },
    { field: 'server_communication_verification', name: 'Verificación comunicación servidor' }
  ];

  for (const item of section3Items) {
    if (formData.value.section3[item.field as keyof typeof formData.value.section3] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 3)`;
    }
  }

  // Validar checkboxes de Sección 4: Barrera de Salida
  const section4Items = [
    { field: 'cabinet_cleaning', name: 'Limpieza gabinete' },
    { field: 'arm_review', name: 'Revisión brazo' },
    { field: 'automatic_opening_test', name: 'Prueba apertura automática' },
    { field: 'magnetic_loop_review', name: 'Revisión lazo magnético' }
  ];

  for (const item of section4Items) {
    if (formData.value.section4[item.field as keyof typeof formData.value.section4] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 4)`;
    }
  }

  // Validar checkboxes de Sección 5: Caja de Pago Manual
  const section5Items = [
    { field: 'equipment_cleaning', name: 'Limpieza equipo' },
    { field: 'receipt_printer_test', name: 'Prueba impresora boleta' },
    { field: 'money_drawer_review', name: 'Revisión gaveta dinero' },
    { field: 'pos_transbank_klap_test', name: 'Prueba POS / Transbank / Klap' },
    { field: 'system_connection_verification', name: 'Verificación conexión sistema' }
  ];

  for (const item of section5Items) {
    if (formData.value.section5[item.field as keyof typeof formData.value.section5] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 5)`;
    }
  }

  // Validar checkboxes de Sección 6: Caja de Pago Automática / Autoservicio
  const section6Items = [
    { field: 'touch_screen_cleaning', name: 'Limpieza pantalla táctil' },
    { field: 'ticket_reader_test', name: 'Prueba lector ticket' },
    { field: 'bank_card_reader_test', name: 'Prueba lector tarjetas bancarias' },
    { field: 'banknote_coin_acceptance_test', name: 'Prueba aceptación billetes/monedas' },
    { field: 'change_return_verification', name: 'Verificación devolución cambio' },
    { field: 'printer_review', name: 'Revisión impresora' },
    { field: 'bill_to_bill_review', name: 'Revisión Bill to Bill' },
    { field: 'safes_review', name: 'Revisión cofres' }
  ];

  for (const item of section6Items) {
    if (formData.value.section6[item.field as keyof typeof formData.value.section6] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 6)`;
    }
  }

  // Validar checkboxes de Sección 7: Sistema General
  const section7Items = [
    { field: 'server_operational', name: 'Servidor operativo' },
    { field: 'equipment_communication', name: 'Comunicación entre equipos' },
    { field: 'lpr_camera_functioning', name: 'Cámara LPR funcionando' },
    { field: 'ups_operational', name: 'UPS operativo' },
    { field: 'electrical_panel_reviewed', name: 'Tablero eléctrico revisado' },
    { field: 'network_status', name: 'Estado red' },
    { field: 'signage_good_condition', name: 'Señalética en buen estado' }
  ];

  for (const item of section7Items) {
    if (formData.value.section7[item.field as keyof typeof formData.value.section7] === null) {
      return `Debe seleccionar una opción para: ${item.name} (Sección 7)`;
    }
  }

  return null; // Todas las validaciones pasaron
};

const submitForm = async () => {
  isLoading.value = true;
  alertMessage.value = '';
  successMessage.value = '';

  // Validar todos los campos obligatorios
  const validationError = validateForm();
  if (validationError) {
    alertMessage.value = validationError;
    isLoading.value = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  try {
    const token = localStorage.getItem('accessToken');
    
    // Preparar el payload según el schema PreventiveMaintenanceCreate
    const payload = {
      branch_office_id: formData.value.branch_office_id,
      address: formData.value.address,
      maintenance_date: formData.value.maintenance_date,
      technician_name: formData.value.technician_name,
      manager_name: formData.value.manager_name,
      detected_failures: formData.value.detected_failures,
      corrective_actions: formData.value.corrective_actions,
      technician_signature: formData.value.technician_signature,
      manager_signature: formData.value.manager_signature,
      // Sección 1: Expendedora de Ticket
      section1: {
        external_cleaning: formData.value.section1.external_cleaning,
        printer_cleaning: formData.value.section1.printer_cleaning,
        sensor_review: formData.value.section1.sensor_review,
        print_verification: formData.value.section1.print_verification,
        paper_stock_review: formData.value.section1.paper_stock_review,
        ticket_emission_test: formData.value.section1.ticket_emission_test,
        electrical_network_review: formData.value.section1.electrical_network_review,
        observations: formData.value.section1.observations
      },
      // Sección 2: Barrera de Acceso
      section2: {
        interior_cleaning: formData.value.section2.interior_cleaning,
        arm_structure_review: formData.value.section2.arm_structure_review,
        bolts_anchors_adjustment: formData.value.section2.bolts_anchors_adjustment,
        open_close_test: formData.value.section2.open_close_test,
        loop_review: formData.value.section2.loop_review,
        motor_lubrication: formData.value.section2.motor_lubrication,
        observations: formData.value.section2.observations
      },
      // Sección 3: Validadora de Ticket
      section3: {
        reader_cleaning: formData.value.section3.reader_cleaning,
        code_qr_reading_test: formData.value.section3.code_qr_reading_test,
        button_status: formData.value.section3.button_status,
        network_connection_review: formData.value.section3.network_connection_review,
        subscriber_card_test: formData.value.section3.subscriber_card_test,
        server_communication_verification: formData.value.section3.server_communication_verification,
        observations: formData.value.section3.observations
      },
      // Sección 4: Barrera de Salida
      section4: {
        cabinet_cleaning: formData.value.section4.cabinet_cleaning,
        arm_review: formData.value.section4.arm_review,
        automatic_opening_test: formData.value.section4.automatic_opening_test,
        magnetic_loop_review: formData.value.section4.magnetic_loop_review,
        observations: formData.value.section4.observations
      },
      // Sección 5: Caja de Pago Manual
      section5: {
        equipment_cleaning: formData.value.section5.equipment_cleaning,
        receipt_printer_test: formData.value.section5.receipt_printer_test,
        money_drawer_review: formData.value.section5.money_drawer_review,
        pos_transbank_klap_test: formData.value.section5.pos_transbank_klap_test,
        system_connection_verification: formData.value.section5.system_connection_verification,
        observations: formData.value.section5.observations
      },
      // Sección 6: Caja de Pago Automática / Autoservicio
      section6: {
        touch_screen_cleaning: formData.value.section6.touch_screen_cleaning,
        ticket_reader_test: formData.value.section6.ticket_reader_test,
        bank_card_reader_test: formData.value.section6.bank_card_reader_test,
        banknote_coin_acceptance_test: formData.value.section6.banknote_coin_acceptance_test,
        change_return_verification: formData.value.section6.change_return_verification,
        printer_review: formData.value.section6.printer_review,
        bill_to_bill_review: formData.value.section6.bill_to_bill_review,
        safes_review: formData.value.section6.safes_review,
        observations: formData.value.section6.observations
      },
      // Sección 7: Sistema General
      section7: {
        server_operational: formData.value.section7.server_operational,
        equipment_communication: formData.value.section7.equipment_communication,
        lpr_camera_functioning: formData.value.section7.lpr_camera_functioning,
        ups_operational: formData.value.section7.ups_operational,
        electrical_panel_reviewed: formData.value.section7.electrical_panel_reviewed,
        network_status: formData.value.section7.network_status,
        signage_good_condition: formData.value.section7.signage_good_condition,
        observations: formData.value.section7.observations
      }
    };

    console.log('Enviando POST a:', 'http://127.0.0.1:8000/api/preventive_maintenances/store');
    console.log('Payload:', JSON.stringify(payload, null, 2));
    console.log('Token:', token ? 'Presente' : 'Ausente');
    console.log('Método HTTP: POST');

    const response = await axios.post(
      'http://127.0.0.1:8000/api/preventive_maintenances/store',
      payload,
      {
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log('Respuesta del servidor:', response);

    if (response.data) {
      // Guardar el estado de éxito en localStorage
      localStorage.setItem('create_preventive_maintenance_status', '1');
      successMessage.value = 'Mantención preventiva guardada con éxito';
      setTimeout(() => {
        router.push('/maintenance/preventive');
      }, 2000);
    } else {
      alertMessage.value = response.data?.detail || 'Error al guardar la mantención preventiva';
    }
  } catch (error: any) {
    console.error('Error al guardar la mantención preventiva:', error);
    console.error('URL intentada:', error.config?.url);
    console.error('Método HTTP:', error.config?.method);
    console.error('Status:', error.response?.status);
    console.error('Response data:', error.response?.data);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else if (error.response?.status === 404) {
      alertMessage.value = 'Endpoint no encontrado. Verifique que la ruta del backend sea correcta: /api/preventive_maintenances/';
    } else {
      alertMessage.value = error.response?.data?.detail || error.response?.data?.message || `Error al guardar la mantención preventiva (${error.response?.status || 'Error desconocido'})`;
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/maintenance/preventive');
};

onMounted(() => {
  getBranchOffices();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="successMessage" type="success" class="mb-4">
      {{ successMessage }}
    </v-alert>
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>

    <v-col cols="12">
      <v-card variant="outlined" rounded="lg">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">CHECK LIST MANTENCIÓN PREVENTIVA ESTACIONAMIENTO</v-toolbar-title>
        </v-toolbar>
        <v-divider></v-divider>

        <v-card-text class="pa-5">
          <!-- Datos Administrativos -->
          <v-row class="mb-4">
            <v-col cols="12" md="6">
              <v-label class="mb-2">Sucursal</v-label>
              <v-select
                v-model="formData.branch_office_id"
                :items="branch_offices"
                item-title="branch_office"
                item-value="id"
                label="- Seleccionar -"
                color="primary"
                density="comfortable"
                variant="outlined"
                hide-details
                @update:model-value="getBranchOfficeAddress"
              ></v-select>
            </v-col>
            <v-col cols="12" md="6">
              <v-label class="mb-2">Dirección</v-label>
              <v-text-field
                v-model="formData.address"
                label="Dirección"
                color="primary"
                density="comfortable"
                variant="outlined"
                hide-details
                readonly
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="4">
              <v-label class="mb-2">Fecha</v-label>
              <v-text-field
                v-model="formData.maintenance_date"
                type="date"
                label="Filtro calendario"
                color="primary"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="4">
              <v-label class="mb-2">Técnico Responsable</v-label>
              <v-text-field
                v-model="formData.technician_name"
                label="Técnico Responsable"
                color="primary"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
            <v-col cols="12" md="4">
              <v-label class="mb-2">Encargado</v-label>
              <v-text-field
                v-model="formData.manager_name"
                label="Encargado"
                color="primary"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-text-field>
            </v-col>
          </v-row>

          <v-divider class="my-6"></v-divider>

          <!-- Sección 1: Expendedora de Ticket -->
          <h4 class="text-h6 mb-4">1. Expendedora de Ticket</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza exterior del equipo
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.external_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.external_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.external_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.external_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza impresora
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.printer_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.printer_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.printer_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.printer_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión sensores
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.sensor_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.sensor_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.sensor_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.sensor_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Verificación impresión correcta
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.print_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.print_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.print_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.print_verification"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión stock papel
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.paper_stock_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.paper_stock_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.paper_stock_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.paper_stock_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 6 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba emisión ticket
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.ticket_emission_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.ticket_emission_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.ticket_emission_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.ticket_emission_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 7 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión conexión eléctrica y red
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.electrical_network_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.electrical_network_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section1.electrical_network_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section1.observations.electrical_network_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 2: Barrera de Acceso -->
          <h4 class="text-h6 mb-4">2. Barrera de Acceso</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza Interior
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.interior_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.interior_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.interior_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.interior_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión brazo y estructura
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.arm_structure_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.arm_structure_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.arm_structure_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.arm_structure_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Ajuste pernos y anclajes
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.bolts_anchors_adjustment" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.bolts_anchors_adjustment" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.bolts_anchors_adjustment" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.bolts_anchors_adjustment"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba apertura/cierre
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.open_close_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.open_close_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.open_close_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.open_close_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión Loop
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.loop_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 6 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Lubricación motor
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.motor_lubrication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.motor_lubrication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section2.motor_lubrication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section2.observations.motor_lubrication"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 3: Validadora de Ticket -->
          <h4 class="text-h6 mb-4">3. Validadora de Ticket</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza lector
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.reader_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.reader_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.reader_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.reader_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba lectura código / QR
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.code_qr_reading_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.code_qr_reading_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.code_qr_reading_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.code_qr_reading_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Estado botón
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.button_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.button_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.button_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.button_status"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión conexión red
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.network_connection_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.network_connection_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.network_connection_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.network_connection_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba tarjeta abonados
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.subscriber_card_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.subscriber_card_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.subscriber_card_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.subscriber_card_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 6 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Verificación comunicación servidor
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.server_communication_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.server_communication_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section3.server_communication_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section3.observations.server_communication_verification"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 4: Barrera de Salida -->
          <h4 class="text-h6 mb-4">4. Barrera de Salida</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza gabinete
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.cabinet_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.cabinet_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.cabinet_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section4.observations.cabinet_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión brazo
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.arm_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.arm_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.arm_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section4.observations.arm_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba apertura automática
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.automatic_opening_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.automatic_opening_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.automatic_opening_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section4.observations.automatic_opening_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión lazo magnético
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.magnetic_loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.magnetic_loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section4.magnetic_loop_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section4.observations.magnetic_loop_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 5: Caja de Pago Manual -->
          <h4 class="text-h6 mb-4">5. Caja de Pago Manual</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza equipo
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.equipment_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.equipment_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.equipment_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section5.observations.equipment_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba impresora boleta
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.receipt_printer_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.receipt_printer_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.receipt_printer_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section5.observations.receipt_printer_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión gaveta dinero
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.money_drawer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.money_drawer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.money_drawer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section5.observations.money_drawer_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba POS / Transbank / Klap
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.pos_transbank_klap_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.pos_transbank_klap_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.pos_transbank_klap_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section5.observations.pos_transbank_klap_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Verificación conexión sistema
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.system_connection_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.system_connection_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section5.system_connection_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section5.observations.system_connection_verification"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 6: Caja de Pago Automática / Autoservicio -->
          <h4 class="text-h6 mb-4">6. Caja de Pago Automática / Autoservicio</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Limpieza pantalla táctil
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.touch_screen_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.touch_screen_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.touch_screen_cleaning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.touch_screen_cleaning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba lector ticket
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.ticket_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.ticket_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.ticket_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.ticket_reader_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba lector tarjetas bancarias
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bank_card_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bank_card_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bank_card_reader_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.bank_card_reader_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Prueba aceptación billetes/monedas
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.banknote_coin_acceptance_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.banknote_coin_acceptance_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.banknote_coin_acceptance_test" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.banknote_coin_acceptance_test"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Verificación devolución cambio
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.change_return_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.change_return_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.change_return_verification" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.change_return_verification"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 6 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión impresora
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.printer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.printer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.printer_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.printer_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 7 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión Bill to Bill
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bill_to_bill_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bill_to_bill_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.bill_to_bill_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.bill_to_bill_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 8 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Revisión cofres
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.safes_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.safes_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section6.safes_review" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section6.observations.safes_review"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <!-- Sección 7: Sistema General -->
          <h4 class="text-h6 mb-4">7. Sistema General</h4>
          <v-card variant="outlined" class="mb-6">
            <!-- Header -->
            <v-row class="ma-0 bg-containerBg border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                <strong>Ítem</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>Sí</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>No</strong>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center">
                <strong>N/A</strong>
              </v-col>
              <v-col cols="12" md="5" class="pa-3 d-none d-md-flex align-center">
                <strong>Observaciones</strong>
              </v-col>
            </v-row>
            
            <!-- Fila 1 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Servidor operativo
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.server_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.server_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.server_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.server_operational"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 2 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Comunicación entre equipos
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.equipment_communication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.equipment_communication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.equipment_communication" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.equipment_communication"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 3 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Cámara LPR funcionando
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.lpr_camera_functioning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.lpr_camera_functioning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.lpr_camera_functioning" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.lpr_camera_functioning"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 4 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                UPS operativo
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.ups_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.ups_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.ups_operational" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.ups_operational"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 5 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Tablero eléctrico revisado
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.electrical_panel_reviewed" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.electrical_panel_reviewed" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.electrical_panel_reviewed" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.electrical_panel_reviewed"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 6 -->
            <v-row class="ma-0 border-bottom">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Estado red
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.network_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.network_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.network_status" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.network_status"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
            <!-- Fila 7 -->
            <v-row class="ma-0">
              <v-col cols="12" md="4" class="pa-3 d-flex align-center">
                Señalética en buen estado
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.signage_good_condition" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="1" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">Sí</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.signage_good_condition" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="2" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">No</span>
              </v-col>
              <v-col cols="4" md="1" class="pa-3 d-flex justify-center align-center gap-1">
                <v-radio-group v-model="formData.section7.signage_good_condition" hide-details density="compact" class="radio-group-single">
                  <v-radio :value="3" color="primary" density="compact" hide-details></v-radio>
                </v-radio-group>
                <span class="d-md-none text-caption">N/A</span>
              </v-col>
              <v-col cols="12" md="5" class="pa-3">
                <v-text-field
                  v-model="formData.section7.observations.signage_good_condition"
                  placeholder="Observaciones"
                  variant="outlined"
                  density="compact"
                  hide-details
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card>

          <v-divider class="my-6"></v-divider>

          <!-- Detalle de Fallas y Acciones Correctivas -->
          <v-row class="mb-4">
            <v-col cols="12">
              <v-label class="mb-2">Detalle de Fallas Detectadas</v-label>
              <v-textarea
                v-model="formData.detected_failures"
                variant="outlined"
                rows="5"
                hide-details
              ></v-textarea>
            </v-col>
            <v-col cols="12">
              <v-label class="mb-2">Acciones Correctivas Realizadas</v-label>
              <v-textarea
                v-model="formData.corrective_actions"
                variant="outlined"
                rows="5"
                hide-details
              ></v-textarea>
            </v-col>
          </v-row>

          <v-divider class="my-6"></v-divider>

          <!-- Firmas -->
          <v-row class="mb-4">
            <v-col cols="12" md="6">
              <SignaturePad
                v-model="formData.technician_signature"
                label="Firma Técnico"
              />
            </v-col>
            <v-col cols="12" md="6">
              <SignaturePad
                v-model="formData.manager_signature"
                label="Firma Encargado o colaborador"
              />
            </v-col>
          </v-row>

          <!-- Botones -->
          <v-row class="mt-6">
            <v-col cols="12" class="text-end">
              <v-btn
                color="primary"
                rounded="md"
                variant="flat"
                class="me-4"
                @click="submitForm"
                :loading="isLoading"
                :disabled="isLoading"
              >
                <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Guardar
              </v-btn>
              <v-btn
                color="error"
                rounded="md"
                variant="outlined"
                @click="getBack"
              >
                <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
                Cancelar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.border-bottom {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.v-row.border-bottom:last-child {
  border-bottom: none;
}

.radio-group-inline {
  display: flex;
  gap: 16px;
  justify-content: center;
  align-items: center;
}

.radio-group-inline :deep(.v-radio) {
  margin: 0;
}

.radio-group-single {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  margin: 0;
  padding: 0;
  min-height: 40px;
}

.radio-group-single :deep(.v-radio-group) {
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}

.radio-group-single :deep(.v-radio) {
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.radio-group-single :deep(.v-selection-control) {
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

.radio-group-single :deep(.v-selection-control__input) {
  margin: 0;
  padding: 0;
}
</style>
