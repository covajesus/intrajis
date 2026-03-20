<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';


const router = useRouter();

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Paso N° 1: Revisar Siniestro' });
const breadcrumbs = ref([
  { title: 'Documentos', disabled: false, href: '#' },
  { title: 'Siniestros', disabled: false, href: '#' },
  { title: 'Paso N° 1: Revisar Siniestro', disabled: true, href: '#' }
]);
const sinister_types = ref([
  { value: 1, text: 'Robo completo del vehículo' },
  { value: 2, text: 'Daños al vehículo con robo de especias' },
  { value: 3, text: 'Daños al vehículo' },
]);
const answers = ref([
  { value: '1', text: 'Si' },
  { value: '2', text: 'No' }
]);

const formData = ref({
    branch_office_id: null as number | null,
    sinister_date: '',
    sinister_type_id: null as number | null,
    protected_area_id: null as number | null,
    registered_event_id: null as number | null,
    notified_security_id: null as number | null,
    denounced_authorities_id: null as number | null,
    client_rut: '',
    client_name: '',
    review_description_step_one: '',
    review_description_step_two: '',
    review_description_step_three: '',
    review_description_step_four: '',
    client_last_name: '',
    review_description: '',
    answer_step_1: null as number | null,
    client_phone: '',
    client_email: '',
    brand: '',
    model: '',
    year: '',
    patent: '',
    color: '',
    description: '',
    file: null as File | null,
});

const alertMessage = ref('');
const branch_offices = ref([]);
const file_path = ref('');
const step_three_file_path = ref('');
const step_four_file_path = ref('');
const step_five_file_path = ref('');
const step_six_file_path = ref('');

const scrollToTop = async () => {
  await nextTick();
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const submitForm = async () => {
  alertMessage.value = '';

  if (Number(router.currentRoute.value.params.step) === 1) {
    if (
      !formData.value.answer_step_1
    ) {
      alertMessage.value = 'Todos los campos son obligatorios.';
      scrollToTop(); 
      return;
    }

    const fd = new FormData();
    fd.append('sinister_id', router.currentRoute.value.params.id.toString());
    fd.append('sinister_step_type_id', router.currentRoute.value.params.step.toString());
    fd.append('answer_step_1', formData.value.answer_step_1.toString());
    fd.append('sinister_version_id', '1');

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store_review', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('update_sinister_status', '1');

      router.push('/sinisters');
    } catch (error) {
      console.error('Error al guardar el siniestro:', error);
      alert('Error al subir el archivo o guardar el siniestro.');
    }
  } else if (Number(router.currentRoute.value.params.step) === 2) {
    if (
      !formData.value.review_description_step_one ||
      formData.value.file === null
    ) {
      alertMessage.value = 'Todos los campos son obligatorios.';
      scrollToTop(); 
      return;
    }

    const fd = new FormData();
    fd.append('sinister_id', router.currentRoute.value.params.id.toString());
    fd.append('sinister_step_type_id', router.currentRoute.value.params.step.toString());
    fd.append('review_description', formData.value.review_description_step_one.toString());
    fd.append('sinister_version_id', '1');

    if (formData.value.file) {
      fd.append('support', formData.value.file);
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store_review', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('update_sinister_status', '1');

      router.push('/sinisters');
    } catch (error) {
      console.error('Error al guardar el siniestro:', error);
      alert('Error al subir el archivo o guardar el siniestro.');
    }
  } else if (Number(router.currentRoute.value.params.step) === 3) {
    if (
      !formData.value.review_description_step_two ||
      formData.value.file === null
    ) {
      alertMessage.value = 'Todos los campos son obligatorios.';
      scrollToTop(); 
      return;
    }

    const fd = new FormData();
    fd.append('sinister_id', router.currentRoute.value.params.id.toString());
    fd.append('sinister_step_type_id', router.currentRoute.value.params.step.toString());
    fd.append('review_description', formData.value.review_description_step_two.toString());
    fd.append('sinister_version_id', '1');

    if (formData.value.file) {
      fd.append('support', formData.value.file);
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store_review', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('update_sinister_status', '1');

      router.push('/sinisters');
    } catch (error) {
      console.error('Error al guardar el siniestro:', error);
      alert('Error al subir el archivo o guardar el siniestro.');
    }
  } else if (Number(router.currentRoute.value.params.step) === 4) {
    if (
      !formData.value.review_description_step_three ||
      formData.value.file === null
    ) {
      alertMessage.value = 'Todos los campos son obligatorios.';
      scrollToTop(); 
      return;
    }

    const fd = new FormData();
    fd.append('sinister_id', router.currentRoute.value.params.id.toString());
    fd.append('sinister_step_type_id', router.currentRoute.value.params.step.toString());
    fd.append('review_description', formData.value.review_description_step_three.toString());
    fd.append('sinister_version_id', '1');

    if (formData.value.file) {
      fd.append('support', formData.value.file);
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store_review', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('update_sinister_status', '1');

      router.push('/sinisters');
    } catch (error) {
      console.error('Error al guardar el siniestro:', error);
      alert('Error al subir el archivo o guardar el siniestro.');
    }
  } else if (Number(router.currentRoute.value.params.step) === 5) {
    if (
      !formData.value.review_description_step_four ||
      formData.value.file === null
    ) {
      alertMessage.value = 'Todos los campos son obligatorios.';
      scrollToTop(); 
      return;
    }

    const fd = new FormData();
    fd.append('sinister_id', router.currentRoute.value.params.id.toString());
    fd.append('sinister_step_type_id', router.currentRoute.value.params.step.toString());
    fd.append('review_description', formData.value.review_description_step_four.toString());
    fd.append('sinister_version_id', '1');

    if (formData.value.file) {
      fd.append('support', formData.value.file);
    }

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/sinisters/store_review', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      localStorage.setItem('update_sinister_status', '1');

      router.push('/sinisters');
    } catch (error) {
      console.error('Error al guardar el siniestro:', error);
      alert('Error al subir el archivo o guardar el siniestro.');
    }
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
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

const getSinisterSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/support/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepThreeSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/review_support/' + router.currentRoute.value.params.id + '/2',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response);

    step_three_file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepFourSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/review_support/' + router.currentRoute.value.params.id + '/3',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response);

    step_four_file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepFiveSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/review_support/' + router.currentRoute.value.params.id + '/4',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response);

    step_five_file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepSixSupport = async () => {
  try {
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/review_support/' + router.currentRoute.value.params.id + '/5',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response);

    step_six_file_path.value = response.data.message;

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinister = async () => {
  try {
    console.log(router.currentRoute.value.params.id)
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/edit/' + router.currentRoute.value.params.id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response)
    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.sinister_data);

        formData.value.branch_office_id = messageObject.sinister_data.branch_office_id;
        formData.value.sinister_date = messageObject.sinister_data.sinister_date;
        formData.value.sinister_type_id = messageObject.sinister_data.sinister_type_id;
        if (messageObject.sinister_data.protected_area_id == 1) {
          formData.value.protected_area_id = "Si";
        } else {
          formData.value.protected_area_id = "No";
        }

        if (messageObject.sinister_data.registered_event_id == 1) {
          formData.value.registered_event_id = "Si";
        } else {
          formData.value.registered_event_id = "No";
        }

        if (messageObject.sinister_data.notified_security_id == 1) {
          formData.value.notified_security_id = "Si";
        } else {
          formData.value.notified_security_id = "No";
        }

        if (messageObject.sinister_data.denounced_authorities_id == 1) {
          formData.value.denounced_authorities_id = "Si";
        } else {
          formData.value.denounced_authorities_id = "No";
        }

        formData.value.client_rut = messageObject.sinister_data.client_rut;
        formData.value.client_name = messageObject.sinister_data.client_name;
        formData.value.client_last_name = messageObject.sinister_data.client_last_name;
        formData.value.client_phone = messageObject.sinister_data.client_phone;
        formData.value.client_email = messageObject.sinister_data.client_email;
        formData.value.brand = messageObject.sinister_data.brand;
        formData.value.model = messageObject.sinister_data.model;
        formData.value.year = messageObject.sinister_data.year;
        formData.value.patent = messageObject.sinister_data.patent;
        formData.value.color = messageObject.sinister_data.color;
        formData.value.description = messageObject.sinister_data.description;
    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepThree = async () => {
  try {
    console.log(router.currentRoute.value.params.id)
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/sinister_review/' + router.currentRoute.value.params.id + '/2',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response)
    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.sinister_data);

        formData.value.review_description_step_one = messageObject.sinister_data.review_description;

    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepFour = async () => {
  try {
    console.log(router.currentRoute.value.params.id)
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/sinister_review/' + router.currentRoute.value.params.id + '/3',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response)
    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.sinister_data);

        formData.value.review_description_step_two = messageObject.sinister_data.review_description;

    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepFive = async () => {
  try {
    console.log(router.currentRoute.value.params.id)
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/sinister_review/' + router.currentRoute.value.params.id + '/4',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response)
    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.sinister_data);

        formData.value.review_description_step_three = messageObject.sinister_data.review_description;

    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

const getSinisterReviewStepSix = async () => {
  try {
    console.log(router.currentRoute.value.params.id)
    const response = await axios.get(
      'http://127.0.0.1:8000/api/sinisters/sinister_review/' + router.currentRoute.value.params.id + '/5',
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    console.log(response)
    if (response.data && response.data.message) {
        const messageObject = JSON.parse(response.data.message);
        
        console.log(messageObject.sinister_data);

        formData.value.review_description_step_four = messageObject.sinister_data.review_description;

    } else {
        console.log("No se encontrí el campo 'message' en la respuesta.");
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de regiones:', error);
    }
  }
};

onMounted(() => {
  getBranchOffices();
  getSinister();
  getSinisterSupport();
  getSinisterReviewStepThreeSupport();
  getSinisterReviewStepThree();
  getSinisterReviewStepFourSupport();
  getSinisterReviewStepFour();
  getSinisterReviewStepFiveSupport();
  getSinisterReviewStepFive();
  getSinisterReviewStepSixSupport();
  getSinisterReviewStepSix();
});

const getBack = () => {
  router.push('/sinisters');
};
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
                <v-col cols="12" lg="12">
                    <center><img :src="file_path" height="400" /></center> 
                </v-col>
            </v-row>
            <br>
            <v-divider></v-divider>
            <br>
            <v-row>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.branch_office_id"
                  :items="branch_offices"
                  item-title="branch_office"
                  item-value="id"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha y Hora</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha y Hora"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="datetime-local"
                  hide-details
                  v-model="formData.sinister_date"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Siniestro</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Semestre"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.sinister_type_id"
                  :items="sinister_types"
                  item-title="text"
                  item-value="value"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Marca</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Marca"
                  density="comfortable"
                  aria-label="brand"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.brand"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Modelo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Modelo"
                  density="comfortable"
                  aria-label="model"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.model"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Año</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Año"
                  density="comfortable"
                  aria-label="year"
                  variant="outlined"
                  type="number"
                  hide-details
                  v-model="formData.year"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Patente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Patente"
                  density="comfortable"
                  aria-label="patent"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.patent"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Color</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Color"
                  density="comfortable"
                  aria-label="color"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.color"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">descripción</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="descripción"
                  density="comfortable"
                  aria-label="description"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.description"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿El vehículo estaba estacionado dentro de un área protegida (con cámaras, guardias, etc.)?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.protected_area_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿En caso de haber cámaras de seguridad, esta registrí el evento?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.registered_event_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿Se notificí al personal de seguridad del mandante?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.notified_security_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="wrap-text mb-2">¿Se presentí denuncia ante las autoridades?</v-label>
                <v-select
                  color="primary"
                  label="Respuesta a la Pregunta"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.denounced_authorities_id"
                  :items="answers"
                  item-title="text"
                  item-value="value"
                  disabled="true"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">RUT del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT del Cliente"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.client_rut"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Nombre del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre del Cliente"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client_name"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Apellido del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Apellido del Cliente"
                  density="comfortable"
                  aria-label="client"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client_last_name"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Teléfono del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Teléfono del Cliente"
                  density="comfortable"
                  aria-label="client_phone"
                  variant="outlined"
                  type="text"
                  hide-details
                  v-model="formData.client_phone"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Correo del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Correo del Cliente"
                  density="comfortable"
                  aria-label="client_email"
                  variant="outlined"
                  type="email"
                  hide-details
                  v-model="formData.client_email"
                  disabled="true"
                >
                </v-text-field>
              </v-col>
            </v-row>
            <div v-if="Number(router.currentRoute.value.params.step) === 1">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En revisión</h1>
                </v-col>
                <v-col cols="12" lg="12">
                    <v-label class="mb-2">Despuón de la revisión de los antecedentes mostrados anteriormente, ¿Usted va a aceptar el siniestro?</v-label>
                    <v-select
                    color="primary"
                    label="Respuesta a la Pregunta"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.answer_step_1"
                    :items="answers"
                    item-title="text"
                    item-value="value"
                  >
                  </v-select>
                </v-col>
              </v-row>
            </div>
            <div v-if="Number(router.currentRoute.value.params.step) === 2">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En Revisión</h1>
                  <h3 style="color: green;">El siniestro ha sido aceptado.</h3>
                </v-col>
              </v-row> 
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 3: En Espera de Cotizaciones</h1>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">descripción de las Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las Cotizaciones"
                    density="comfortable"
                    aria-label="review_description_step_one"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_one"
                  >
                  </v-text-field>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Subir Archivo</v-label>
                  <v-file-input
                    v-model="formData.file"
                    label="Selecciona un archivo"
                    accept=".jpg,.png,.pdf"
                    outlined
                    dense
                  ></v-file-input>
                </v-col>
              </v-row>
            </div>
            <div v-if="Number(router.currentRoute.value.params.step) === 3">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En Revisión</h1>
                  <h3 style="color: green;">El siniestro ha sido aceptado.</h3>
                </v-col>
              </v-row> 
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 3: En Espera de Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_three_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las Cotizaciones"
                    density="comfortable"
                    aria-label="review_description"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_one"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 4: Validar Cotizaciones</h1>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">descripción de las validación de Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las validación de Cotizaciones"
                    density="comfortable"
                    aria-label="review_description_step_two"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_two"
                  >
                  </v-text-field>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Subir Archivo</v-label>
                  <v-file-input
                    v-model="formData.file"
                    label="Selecciona un archivo"
                    accept=".jpg,.png,.pdf"
                    outlined
                    dense
                  ></v-file-input>
                </v-col>
              </v-row>
            </div>
            <div v-if="Number(router.currentRoute.value.params.step) === 4">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En Revisión</h1>
                  <h3 style="color: green;">El siniestro ha sido aceptado.</h3>
                </v-col>
              </v-row> 
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 3: En Espera de Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_three_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las Cotizaciones"
                    density="comfortable"
                    aria-label="review_description"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_one"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 4: Validar Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_four_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las validación de Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las validación de Cotizaciones"
                    density="comfortable"
                    aria-label="review_description_step_two"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_two"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 5: En Espera de Pago</h1>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">descripción de En Espera de Pago</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de En Espera de Pago"
                    density="comfortable"
                    aria-label="review_description_step_three"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_three"
                  >
                  </v-text-field>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Subir Archivo</v-label>
                  <v-file-input
                    v-model="formData.file"
                    label="Selecciona un archivo"
                    accept=".jpg,.png,.pdf"
                    outlined
                    dense
                  ></v-file-input>
                </v-col>
              </v-row>
            </div>
            <div v-if="Number(router.currentRoute.value.params.step) === 5">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En Revisión</h1>
                  <h3 style="color: green;">El siniestro ha sido aceptado.</h3>
                </v-col>
              </v-row> 
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 3: En Espera de Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_three_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las Cotizaciones"
                    density="comfortable"
                    aria-label="review_description"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_one"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 4: Validar Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_four_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las validación de Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las validación de Cotizaciones"
                    density="comfortable"
                    aria-label="review_description_step_two"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_two"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 5: En Espera de Pago</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_five_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de En Espera de Pago</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de En Espera de Pago"
                    density="comfortable"
                    aria-label="review_description_step_three"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_three"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 6: Acuerdo Renuncia Acciones</h1>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">descripción de Acuerdo Renuncia Acciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de Acuerdo Renuncia Acciones"
                    density="comfortable"
                    aria-label="review_description_step_four"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_four"
                  >
                  </v-text-field>
                </v-col>
                <v-col cols="12" lg="6">
                  <v-label class="mb-2">Subir Archivo</v-label>
                  <v-file-input
                    v-model="formData.file"
                    label="Selecciona un archivo"
                    accept=".jpg,.png,.pdf"
                    outlined
                    dense
                  ></v-file-input>
                </v-col>
              </v-row>
            </div>
            <div v-if="Number(router.currentRoute.value.params.step) === 6">
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 2: En Revisión</h1>
                  <h3 style="color: green;">El siniestro ha sido aceptado.</h3>
                </v-col>
              </v-row> 
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 3: En Espera de Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_three_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las Cotizaciones"
                    density="comfortable"
                    aria-label="review_description"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_one"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 4: Validar Cotizaciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_four_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de las validación de Cotizaciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de las validación de Cotizaciones"
                    density="comfortable"
                    aria-label="review_description_step_two"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_two"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 5: En Espera de Pago</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_five_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de En Espera de Pago</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de En Espera de Pago"
                    density="comfortable"
                    aria-label="review_description_step_three"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_three"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
              <br>
              <v-divider></v-divider>
              <br>
              <v-row>
                <v-col cols="12" lg="12">
                  <h1>Paso N° 6: Acuerdo Renuncia Acciones</h1>
                </v-col>
                <v-row>
                    <v-col cols="12" lg="12">
                        <center><img :src="step_six_file_path" height="400" /></center> 
                    </v-col>
                </v-row>
                <br>
                <v-divider></v-divider>
                <br>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">descripción de Acuerdo Renuncia Acciones</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="descripción de Acuerdo Renuncia Acciones"
                    density="comfortable"
                    aria-label="review_description_step_four"
                    variant="outlined"
                    type="text"
                    hide-details
                    v-model="formData.review_description_step_four"
                    disabled="true"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
            </div>
          </v-card-text>
          <v-col cols="12" class="text-end" v-if="Number(router.currentRoute.value.params.step) !== 6">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
    
  </v-row>
</template>

<style scoped>
.wrap-text {
  white-space: normal !important;
  word-wrap: break-word;
}
</style>


