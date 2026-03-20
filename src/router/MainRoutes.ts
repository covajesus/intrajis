const MainRoutes = {
  path: '/main',
  meta: {
    requiresAuth: true
  },
  redirect: '/main/dashboard/default',
  component: () => import('@/layouts/dashboard/DashboardLayout.vue'),
  children: [
    {
      name: 'Home',
      path: '/',
      component: () => import('@/views/Home.vue')
    },
    {
      name: 'Login',
      path: '/login',
      component: () => import('@/views/Login.vue')
    },
    {
      name: 'Contracts',
      path: '/contracts',
      component: () => import('@/views/DocumentContract.vue')
    },
    {
      name: 'CreateContract',
      path: '/contract/create',
      component: () => import('@/views/DocumentCreateContract.vue')
    },
    {
      name: 'Taxes',
      path: '/taxes',
      component: () => import('@/views/DocumentTax.vue')
    },
    {
      name: 'CreateTax',
      path: '/tax/create',
      component: () => import('@/views/DocumentCreateTax.vue')
    },
    {
      name: 'EditContract',
      path: '/contract/edit/:id',
      component: () => import('@/views/DocumentEditContract.vue')
    },
    {
      name: 'EditTax',
      path: '/tax/edit/:id',
      component: () => import('@/views/DocumentEditTax.vue')
    },
    {
      name: 'Patents',
      path: '/patents',
      component: () => import('@/views/DocumentPatent.vue')
    },
    {
      name: 'EditPatent',
      path: '/patent/edit/:id',
      component: () => import('@/views/DocumentEditPatent.vue')
    },
    {
      name: 'CreatePatent',
      path: '/patent/create',
      component: () => import('@/views/DocumentCreatePatent.vue')
    },
    {
      name: 'TrackSubscriberCreatedTickets',
      path: '/created_subscriber_tickets',
      component: () => import('@/views/TrackSubscriberCreatedTickets.vue')
    },
    {
      name: 'TrackSubscriberCreatedBills',
      path: '/created_subscriber_bills',
      component: () => import('@/views/TrackSubscriberCreatedBills.vue')
    },
    {
      name: 'DataMasterCustomer',
      path: '/customers',
      component: () => import('@/views/DataMasterCustomer.vue')
    },
    {
      name: 'DataMasterCreateCustomer',
      path: '/customer/create',
      component: () => import('@/views/DataMasterCreateCustomer.vue')
    },
    {
      name: 'TrackMachineCreatedTickets',
      path: '/created_machine_tickets',
      component: () => import('@/views/TrackMachineCreatedTickets.vue')
    },
    {
      name: 'DashboardCollection',
      path: '/collections',
      component: () => import('@/views/DashboardCollection.vue')
    },
    {
      name: 'Surveys',
      path: '/surveys',
      component: () => import('@/views/Surveys.vue')
    },
    {
      name: 'SurveyCreate',
      path: '/survey/create',
      component: () => import('@/views/SurveyCreate.vue')
    },
    {
      name: 'SurveyView',
      path: '/survey/view/:id',
      component: () => import('@/views/SurveyView.vue')
    },
    {
      name: 'SurveyResults',
      path: '/survey/results/:id',
      component: () => import('@/views/SurveyResults.vue')
    },
    {
      name: 'DashboardRefreshCollections',
      path: '/collections/refresh',
      component: () => import('@/views/DashboardRefreshCollections.vue')
    },
    {
      name: 'DataMasterEditCustomer',
      path: '/customer/edit/:id',
      component: () => import('@/views/DataMasterEditCustomer.vue')
    },
    {
      name: 'BillingToInvoiceCustomerTicket',
      path: '/customer_ticketseriodo',
      component: () => import('@/views/BillingToInvoiceCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceCustomerBill',
      path: '/customer_bills',
      component: () => import('@/views/BillingToInvoiceCustomerBill.vue')
    },
    {
      name: 'DocumentSendDtes',
      path: '/send_dtes',
      component: () => import('@/views/DocumentSendDtes.vue')
    },
    {
      name: 'BillingToInvoiceCustomerTicket',
      path: '/customer_tickets',
      component: () => import('@/views/BillingToInvoiceCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceCustomerCreditNote',
      path: '/credit_notes',
      component: () => import('@/views/BillingToInvoiceCustomerCreditNote.vue')
    },
    {
      name: 'BillingToInvoiceCreditNoteDetail',
      path: '/customer_ticket_bill/credit_note/:id',
      component: () => import('@/views/BillingToInvoiceCreditNoteDetail.vue')
    },
    {
      name: 'BillingToInvoiceCreateCustomerTicket',
      path: '/customer_ticket/create',
      component: () => import('@/views/BillingToInvoiceCreateCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceCreateCustomerBill',
      path: '/customer_bill/create',
      component: () => import('@/views/BillingToInvoiceCreateCustomerBill.vue')
    },
    {
      name: 'BillingCafMachineTicket',
      path: '/caf_machine_tickets',
      component: () => import('@/views/BillingCafMachineTicket.vue')
    },
    {
      name: 'BillingCafCreateMachineTicket',
      path: '/caf_machine_ticket/create',
      component: () => import('@/views/BillingCafCreateMachineTicket.vue')
    },
    {
      name: 'BillingManualCafMachine',
      path: '/caf_machine_ticket/manual',
      component: () => import('@/views/BillingManualCafMachine.vue')
    },
    {
      name: 'BillingCafRequestMachineTicket',
      path: '/caf_machine_ticket/request',
      component: () => import('@/views/BillingCafRequestMachineTicket.vue')
    },
    {
      name: 'BillingToInvoiceReviewCustomerTicket',
      path: '/customer_ticket/review/:id',
      component: () => import('@/views/BillingToInvoiceReviewCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceReviewCustomerBill',
      path: '/customer_bill/review/:id',
      component: () => import('@/views/BillingToInvoiceReviewCustomerBill.vue')
    },
    {
      name: 'BillingToInvoiceOpenCustomerBillingPeriod',
      path: '/open_customer_billing_period',
      component: () => import('@/views/BillingToInvoiceOpenCustomerBillingPeriod.vue')
    },
    {
      name: 'BillingToInvoiceEditCustomerTicket',
      path: '/customer_ticket/edit/:id',
      component: () => import('@/views/BillingToInvoiceEditCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceEditCustomerBill',
      path: '/customer_bill/edit/:id',
      component: () => import('@/views/BillingToInvoiceEditCustomerBill.vue')
    },
    {
      name: 'BillingToInvoiceCreateCreditNoteCustomerTicket',
      path: '/customer_ticket/credit_note/:id',
      component: () => import('@/views/BillingToInvoiceCreateCreditNoteCustomerTicket.vue')
    },
    {
      name: 'BillingToInvoiceCreateCreditNoteCustomerBill',
      path: '/customer_bill/credit_note/:id',
      component: () => import('@/views/BillingToInvoiceCreateCreditNoteCustomerBill.vue')
    },
    {
      name: 'TrackReceivedTributaryDocuments',
      path: '/received_tributary_documents',
      component: () => import('@/views/TrackReceivedTributaryDocuments.vue')
    },
    {
      name: 'ReviewTributaryDocument',
      path: '/tributary_document/review/:id',
      component: () => import('@/views/ReviewTributaryDocument.vue')
    },
    {
      name: 'PayReceivedTributaryDocument',
      path: '/pay_received_tributary_documents',
      component: () => import('@/views/PayReceivedTributaryDocument.vue')
    },
    {
      name: 'PayReceivedTributaryDocumentDetail',
      path: '/pay_received_tributary_document/detail/:id',
      component: () => import('@/views/PayReceivedTributaryDocumentDetail.vue')
    },
    {
      name: 'TrackSubscriberCreatedTicketsBills',
      path: '/created_subscriber_tickets_bills',
      component: () => import('@/views/TrackSubscriberCreatedTicketsBills.vue')
    },
    {
      name: 'BillingToInvoiceReviewCustomerTicketBill',
      path: '/customer_ticket_bill/review/:id',
      component: () => import('@/views/BillingToInvoiceReviewCustomerTicketBill.vue')
    },
    {
      name: 'BillingToInvoiceCreateCreditNoteCustomerTicketBill',
      path: '/customer_ticket_bill/credit_note/:id',
      component: () => import('@/views/BillingToInvoiceCreateCreditNoteCustomerTicketBill.vue')
    },
    {
      name: 'MachineCreditNoteTicket',
      path: '/machine_ticket/credit_note/:id',
      component: () => import('@/views/MachineCreditNoteTicket.vue')
    },
    {
      name: 'TrackMachineCreatedResendDte',
      path: '/machine_ticket/resend/:id',
      component: () => import('@/views/TrackMachineCreatedResendDte.vue')
    },
    {
      name: 'ManagementDeposits',
      path: '/deposits',
      component: () => import('@/views/ManagementDeposits.vue')
    },
    {
      name: 'ManagementCreateDeposit',
      path: '/deposit/create',
      component: () => import('@/views/ManagementCreateDeposit.vue')
    },
    {
      name: 'ManagementReviewDeposit',
      path: '/deposit/review/:id',
      component: () => import('@/views/ManagementReviewDeposit.vue')
    },
    {
      name: 'DashboardCollectionDetail',
      path: '/collection_details',
      component: () => import('@/views/DashboardCollectionDetail.vue')
    },
    {
      name: 'DocumentCarbonMonoxide',
      path: '/carbon_monoxides',
      component: () => import('@/views/DocumentCarbonMonoxide.vue')
    },
    {
      name: 'DocumentCreateCarbonMonoxide',
      path: '/carbon_monoxide/create',
      component: () => import('@/views/DocumentCreateCarbonMonoxide.vue')
    },
    {
      name: 'DocumentSinister',
      path: '/sinisters',
      component: () => import('@/views/DocumentSinister.vue')
    },
    {
      name: 'DocumentCreateSinister',
      path: '/sinister/create',
      component: () => import('@/views/DocumentCreateSinister.vue')
    },
    {
      name: 'DocumentCreateBankStatement',
      path: '/bank_statement/create',
      component: () => import('@/views/DocumentCreateBankStatement.vue')
    },
    {
      name: 'DocumentCustomerBankStatement',
      path: '/customer_bank_statements',
      component: () => import('@/views/DocumentCustomerBankStatement.vue')
    },
    {
      name: 'DocumentDepositBankStatement',
      path: '/deposit_bank_statements',
      component: () => import('@/views/DocumentDepositBankStatement.vue')
    },
    {
      name: 'DocumentCreateSinister',
      path: '/sinister/create',
      component: () => import('@/views/DocumentCreateSinister.vue')
    },
    {
      name: 'DocumentReviewSinister',
      path: '/sinister/review/:id/:step',
      component: () => import('@/views/DocumentReviewSinister.vue')
    },
    {
      name: 'ManagementReimbursements',
      path: '/reimbursements',
      component: () => import('@/views/ManagementReimbursements.vue')
    },
    {
      name: 'DataMasterUser',
      path: '/users',
      component: () => import('@/views/DataMasterUser.vue')
    },
    {
      name: 'DataMasterCreateUser',
      path: '/user/create',
      component: () => import('@/views/DataMasterCreateUser.vue')
    },
    {
      name: 'DataMasterEditUser',
      path: '/user/edit/:id',
      component: () => import('@/views/DataMasterEditUser.vue')
    },
    {
      name: 'DocumentCreateSimpleSinister',
      path: '/simple_sinister/create',
      component: () => import('@/views/DocumentCreateSimpleSinister.vue')
    },
    {
      name: 'DocumentReviewSimpleSinister',
      path: '/simple_sinister/review/:id/:step',
      component: () => import('@/views/DocumentReviewSimpleSinister.vue')
    },
    {
      name: 'ManagementCapitulation',
      path: '/capitulations',
      component: () => import('@/views/ManagementCapitulation.vue')
    },
    {
      name: 'ManagementCreateCapitulation',
      path: '/capitulation/create',
      component: () => import('@/views/ManagementCreateCapitulation.vue')
    },
    {
      name: 'ManagementReviewCapitulation',
      path: '/capitulation/review/:id',
      component: () => import('@/views/ManagementReviewCapitulation.vue')
    },
    {
      name: 'ManagementPayCapitulation',
      path: '/capitulation/pay/:id',
      component: () => import('@/views/ManagementPayCapitulation.vue')
    },
    {
      name: 'ManagementImputeCapitulation',
      path: '/capitulation/impute/:id',
      component: () => import('@/views/ManagementImputeCapitulation.vue')
    },
    {
      name: 'ManagementResumeCapitulation',
      path: '/capitulation/resume/:id',
      component: () => import('@/views/ManagementResumeCapitulation.vue')
    },
    {
      name: 'DocumentCashReserve',
      path: '/cash_reserves',
      component: () => import('@/views/DocumentCashReserve.vue')
    },
    {
      name: 'DocumentCreateCashReserve',
      path: '/cash_reserve/create',
      component: () => import('@/views/DocumentCreateCashReserve.vue')
    },
    {
      name: 'DocumentIntership',
      path: '/interships',
      component: () => import('@/views/DocumentIntership.vue')
    },
    {
      name: 'DocumentCreateIntership',
      path: '/intership/create',
      component: () => import('@/views/DocumentCreateIntership.vue')
    },
    {
      name: 'DocumentReviewIntership',
      path: '/intership/review/:id',
      component: () => import('@/views/DocumentReviewIntership.vue')
    },
    {
      name: 'HumanResourceHonorary',
      path: '/honoraries',
      component: () => import('@/views/HumanResourceHonorary.vue')
    },
    {
      name: 'HumanResourceCreateHonorary',
      path: '/honorary/create',
      component: () => import('@/views/HumanResourceCreateHonorary.vue')
    },
    {
      name: 'DocumentCreateEmployeeIntership',
      path: '/employee_intership/create',
      component: () => import('@/views/DocumentCreateEmployeeIntership.vue')
    },
    {
      name: 'DocumentEmployeeIntership',
      path: '/employees_interships',
      component: () => import('@/views/DocumentEmployeeIntership.vue')
    },
    {
      name: 'DocumentReviewEmployeeIntership',
      path: '/employee_intership/review/:id',
      component: () => import('@/views/DocumentReviewEmployeeIntership.vue')
    },
    {
      name: 'HumanResourceReviewHonorary',
      path: '/honorary/review/:id',
      component: () => import('@/views/HumanResourceReviewHonorary.vue')
    },
    {
      name: 'HumanResourceCheckHonorary',
      path: '/honorary/check/:id',
      component: () => import('@/views/HumanResourceCheckHonorary.vue')
    },
    {
      name: 'HumanResourceImputeHonorary',
      path: '/honorary/impute/:id',
      component: () => import('@/views/HumanResourceImputeHonorary.vue')
    },
    {
      name: 'DataMasterUpdateSetting',
      path: '/settings',
      component: () => import('@/views/DataMasterUpdateSetting.vue')
    },
    {
      name: 'DocumentMaintenance',
      path: '/maintenances',
      component: () => import('@/views/DocumentMaintenance.vue')
    },
    {
      name: 'DocumentCreateMaintenance',
      path: '/maintenance/create',
      component: () => import('@/views/DocumentCreateMaintenance.vue')
    },
    {
      name: 'DocumentDemarcation',
      path: '/demarcations',
      component: () => import('@/views/DocumentDemarcation.vue')
    },
    {
      name: 'DocumentCreateDemarcation',
      path: '/demarcation/create',
      component: () => import('@/views/DocumentCreateDemarcation.vue')
    },
    {
      name: 'ManagementTotalCapitulation',
      path: '/total_accepted_capitulations',
      component: () => import('@/views/ManagementTotalCapitulation.vue')
    },
    {
      name: 'ManagementTotalDetailCapitulation',
      path: '/capitulation/detail/:id',
      component: () => import('@/views/ManagementTotalDetailCapitulation.vue')
    },
    {
      name: 'DocumentReviewDemarcation',
      path: '/demarcation/review/:id',
      component: () => import('@/views/DocumentReviewDemarcation.vue')
    },
    {
      name: 'AccountabilityCustomerCollection',
      path: '/customer_collections',
      component: () => import('@/views/AccountabilityCustomerCollection.vue')
    },
    {
      name: 'ManagementDetailCapitulation',
      path: '/capitulation/show/:id',
      component: () => import('@/views/ManagementDetailCapitulation.vue')
    },
    {
      name: 'ManagementMassiveImputeCapitulation',
      path: '/capitulation/massive_impute',
      component: () => import('@/views/ManagementMassiveImputeCapitulation.vue')
    },
    {
      name: 'DocumentReviewMaintenance',
      path: '/maintenance/review/:id',
      component: () => import('@/views/DocumentReviewMaintenance.vue')
    },
    {
      name: 'MaintenancePreventiveList',
      path: '/maintenance/preventive',
      component: () => import('@/views/MaintenancePreventiveList.vue')
    },
    {
      name: 'MaintenancePreventiveForm',
      path: '/maintenance/preventive/create',
      component: () => import('@/views/MaintenancePreventiveForm.vue')
    },
    {
      name: 'DataMasterBranchOffice',
      path: '/branch_offices',
      component: () => import('@/views/DataMasterBranchOffice.vue')
    },
    {
      name: 'DataMasterTransbankData',
      path: '/transbank_data',
      component: () => import('@/views/DataMasterTransbankData.vue')
    },
    {
      name: 'DocumentTransbankStatement',
      path: '/transbank_statements',
      component: () => import('@/views/DocumentTransbankStatement.vue')
    },
    {
      name: 'DocumentCreateTransbankStatement',
      path: '/transbank_statement/create',
      component: () => import('@/views/DocumentCreateTransbankStatement.vue')
    },
    {
      name: 'DataMasterCreateBranchOffice',
      path: '/branch_office/create',
      component: () => import('@/views/DataMasterCreateBranchOffice.vue')
    },
    {
      name: 'DataMasterEditBranchOffice',
      path: '/branch_office/edit/:id',
      component: () => import('@/views/DataMasterEditBranchOffice.vue')
    },
    {
      name: 'DashboardCreateManualCollection',
      path: '/collection/manual',
      component: () => import('@/views/DashboardCreateManualCollection.vue')
    },
    {
      name: 'DashboardEditCollection',
      path: '/collection/edit/:id',
      component: () => import('@/views/DashboardEditCollection.vue')
    },
    {
      name: 'DataMasterExpenseType',
      path: '/expense_types',
      component: () => import('@/views/DataMasterExpenseType.vue')
    },
    {
      name: 'DataMasterCreateExpenseType',
      path: '/expense_type/create',
      component: () => import('@/views/DataMasterCreateExpenseType.vue')
    },
    {
      name: 'DataMasterEditExpenseType',
      path: '/expense_type/edit/:id',
      component: () => import('@/views/DataMasterEditExpenseType.vue')
    },
    {
      name: 'DataMasterGroupDetail',
      path: '/group_details',
      component: () => import('@/views/DataMasterGroupDetail.vue')
    },
    {
      name: 'DataMasterCreateGroupDetail',
      path: '/group_detail/create',
      component: () => import('@/views/DataMasterCreateGroupDetail.vue')
    },
    {
      name: 'DataMasterEditGroupDetail',
      path: '/group_detail/edit/:id',
      component: () => import('@/views/DataMasterEditGroupDetail.vue')
    },
    {
      name: 'DataMasterTag',
      path: '/tags',
      component: () => import('@/views/DataMasterTag.vue')
    },
    {
      name: 'DataMasterCreateTag',
      path: '/tags/create',
      component: () => import('@/views/DataMasterCreateTag.vue')
    },
    {
      name: 'DataMasterEditTag',
      path: '/tags/edit/:id',
      component: () => import('@/views/DataMasterEditTag.vue')
    },
    {
      name: 'DashboardFolio',
      path: '/folios/report',
      component: () => import('@/views/DashboardFolio.vue')
    },
    {
      name: 'RequestFolio',
      path: '/folios/request',
      component: () => import('@/views/RequestFolio.vue')
    },
    {
      name: 'TrackSubscriberCreatedResendWhatsapp',
      path: '/whatsapp/resend/:id',
      component: () => import('@/views/TrackSubscriberCreatedResendWhatsapp.vue')
    },
    {
      name: 'AccountabilityCreateAsset',
      path: '/manual_asset/create',
      component: () => import('@/views/AccountabilityCreateAsset.vue')
    },
    {
      name: 'AccountabilityDeleteAssets',
      path: '/assets/delete',
      component: () => import('@/views/AccountabilityDeleteAssets.vue')
    },
    {
      name: 'DashboardLatestUpdateCashier',
      path: '/latest_update_cashier',
      component: () => import('@/views/DashboardLatestUpdateCashier.vue')
    },
    {
      name: 'AccountabilityDeleteAssets',
      path: '/assets/delete',
      component: () => import('@/views/AccountabilityDeleteAssets.vue')
    },
    {
      name: 'DataMasterCashier',
      path: '/cashiers',
      component: () => import('@/views/DataMasterCashier.vue')
    },
    {
      name: 'DataMasterCreateCashier',
      path: '/cashier/create',
      component: () => import('@/views/DataMasterCreateCashier.vue')
    },
    {
      name: 'DataMasterEditCashier',
      path: '/cashier/edit/:id',
      component: () => import('@/views/DataMasterEditCashier.vue')
    },
    {
      name: 'DashboardFolioQuantity',
      path: '/folio_quantity',
      component: () => import('@/views/DashboardFolioQuantity.vue')
    },
    {
      name: 'AccountabilityCreateMassiveAccountability',
      path: '/massive_accountability',
      component: () => import('@/views/AccountabilityCreateMassiveAccountability.vue')
    },
    {
      name: 'AccountabilityCreateRemuneration',
      path: '/remuneration/create',
      component: () => import('@/views/AccountabilityCreateRemuneration.vue')
    },
    {
      name: 'BillingToInvoiceToBeAcceptedCustomerTicket',
      path: '/customer_ticket_bill/to_be_accepted/:id',
      component: () => import('@/views/BillingToInvoiceToBeAcceptedCustomerTicket.vue')
    },
    {
      name: 'ManagementImportDteByRut',
      path: '/dte/import_by_rut',
      component: () => import('@/views/ManagementImportDteByRut.vue')
    },
    {
      name: 'TrackSubscriberCreatedResendDte',
      path: '/dte/resend/:id',
      component: () => import('@/views/TrackSubscriberCreatedResendDte.vue')
    },
    {
      name: 'AccountabilityDeleteSubscriberAssets',
      path: '/subscriber_assets/delete',
      component: () => import('@/views/AccountabilityDeleteSubscriberAssets.vue')
    },
    {
      name: 'AccountabilityCreateSubscriberAssets',
      path: '/subscriber_assets/create',
      component: () => import('@/views/AccountabilityCreateSubscriberAssets.vue')
    },
    {
      name: 'AccountingEntries',
      path: '/accounting-entries',
      component: () => import('@/views/AccountingEntries.vue')
    },
    {
      name: 'PayCapitulations',
      path: '/pay-capitulations',
      component: () => import('@/views/PayCapitulations.vue')
    },
    {
      name: 'PayCapitulationDetails',
      path: '/pay-capitulation-details/:rut',
      component: () => import('@/views/PayCapitulationDetails.vue')
    },
    {
      name: 'TrackSubscriberUploadDteDepositTransfer',
      path: '/customer_ticket_bill/upload/:id',
      component: () => import('@/views/TrackSubscriberUploadDteDepositTransfer.vue')
    },
    {
      name: 'TrackSubscriberDtePayments',
      path: '/review_dte_payments',
      component: () => import('@/views/TrackSubscriberDtePayments.vue')
    },
    {
      name: 'TrackSubscriberReviewDteDepositTransfer',
      path: '/customer_ticket_bill/review_deposit_transfer/:id',
      component: () => import('@/views/TrackSubscriberReviewDteDepositTransfer.vue')
    },
    {
      name: 'DocumentCreateBankStatementDeposit',
      path: '/bank_statement_deposit/create',
      component: () => import('@/views/DocumentCreateBankStatementDeposit.vue')
    },
    {
      name: 'DocumentCreateBankStatementDte',
      path: '/bank_statement_dte/create',
      component: () => import('@/views/DocumentCreateBankStatementDte.vue')
    },
    {
      name: 'BillingPreCafMachineTicket',
      path: '/pre_caf_machine_tickets',
      component: () => import('@/views/BillingPreCafMachineTicket.vue')
    },
    {
      name: 'BankAccountUser',
      path: '/bank_account_user',
      component: () => import('@/views/DataMasterBankAccountUser.vue')
    },
    {
      name: 'CreateBankAccountUser',
      path: '/bank_account_user/create',
      component: () => import('@/views/DataMasterCreateBankAccountUser.vue')
    },
    {
      name: 'EditBankAccountUser',
      path: '/bank_account_user/edit/:id',
      component: () => import('@/views/DataMasterEditBankAccountUser.vue')
    },
    {
      name: 'InventoryKardex',
      path: '/inventory/kardex',
      component: () => import('@/views/InventoryKardex.vue')
    },
    {
      name: 'InventoryMovements',
      path: '/inventory/movements',
      component: () => import('@/views/InventoryMovements.vue')
    },
    {
      name: 'InventoryCreateMovement',
      path: '/inventory/movements/create',
      component: () => import('@/views/InventoryCreateMovement.vue')
    },
    {
      name: 'InventoryCreateMassiveMovement',
      path: '/inventory/movements/massive',
      component: () => import('@/views/InventoryCreateMassiveMovement.vue')
    },
    {
      name: 'InventoryImputeMovement',
      path: '/inventory/movements/impute/:id',
      component: () => import('@/views/InventoryImputeMovement.vue')
    },
    {
      name: 'InventoryProducts',
      path: '/inventory/products',
      component: () => import('@/views/InventoryProducts.vue')
    },
    {
      name: 'InventoryCreateProduct',
      path: '/inventory/products/create',
      component: () => import('@/views/InventoryCreateProduct.vue')
    },
    {
      name: 'InventoryEditProduct',
      path: '/inventory/products/edit/:id',
      component: () => import('@/views/InventoryEditProduct.vue')
    },
  ]
};

export default MainRoutes;
