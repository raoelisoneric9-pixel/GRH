from rest_framework import routers
from django.urls import path
from .views import (
    ChildViewSet, EmployeeViewSet, FunctionViewSet, DirectionViewSet, ServiceViewSet,
    ContractViewSet, HRDocumentViewSet, LeaveTypeViewSet, LeaveCounterViewSet,
    LeaveRequestViewSet, LeaveValidationViewSet, PlanningViewSet, AttendanceRecordViewSet,
    SystemUserViewSet, RoleViewSet, AdminViewSet, NotificationViewSet, MedicalVisitViewSet,
    MedicationViewSet, PrescriptionViewSet, PrescriptionRequestViewSet, PrescriptionDetailViewSet,
    OfficeLocationViewSet, login_view, logout_view
)

router = routers.DefaultRouter()
router.register(r'children', ChildViewSet)
router.register(r'employees', EmployeeViewSet)
router.register(r'directions', DirectionViewSet)
router.register(r'services', ServiceViewSet)
router.register(r'functions', FunctionViewSet)
router.register(r'contracts', ContractViewSet)
router.register(r'hr-documents', HRDocumentViewSet)
router.register(r'leave-types', LeaveTypeViewSet)
router.register(r'leave-counters', LeaveCounterViewSet)
router.register(r'leave-requests', LeaveRequestViewSet)
router.register(r'leave-validations', LeaveValidationViewSet)
router.register(r'plannings', PlanningViewSet)
router.register(r'attendance-records', AttendanceRecordViewSet)
router.register(r'system-users', SystemUserViewSet)
router.register(r'roles', RoleViewSet)
router.register(r'admins', AdminViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'medical-visits', MedicalVisitViewSet)
router.register(r'medications', MedicationViewSet)
router.register(r'prescriptions', PrescriptionViewSet)
router.register(r'prescription-requests', PrescriptionRequestViewSet)
router.register(r'prescription-details', PrescriptionDetailViewSet)
router.register(r'office-locations', OfficeLocationViewSet)
urlpatterns = router.urls + [
    path('auth/login/', login_view, name='login'),
    path('auth/logout/', logout_view, name='logout'),
]
