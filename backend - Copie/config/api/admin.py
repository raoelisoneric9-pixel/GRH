from django.contrib import admin
from .models import (
    Admin, AttendanceRecord, Child, Contract, Direction, Function,
    HRDocument, LeaveCounter, LeaveRequest, LeaveType, LeaveValidation,
    MedicalVisit, Medication, Notification, OfficeLocation, Planning,
    Prescription, PrescriptionDetail, PrescriptionRequest, Role,
    Service, SystemUser, Employee
)

# Register your models here.
admin.site.register(Employee)
admin.site.register(Child)
admin.site.register(Direction)
admin.site.register(Service)
admin.site.register(Function)
admin.site.register(Contract)
admin.site.register(HRDocument)
admin.site.register(LeaveType)
admin.site.register(LeaveCounter)
admin.site.register(LeaveRequest)
admin.site.register(LeaveValidation)
admin.site.register(Planning)
admin.site.register(AttendanceRecord)
admin.site.register(SystemUser)
admin.site.register(Role)
admin.site.register(Admin)
admin.site.register(Notification)
admin.site.register(MedicalVisit)
admin.site.register(Medication)
admin.site.register(Prescription)
admin.site.register(PrescriptionRequest)
admin.site.register(PrescriptionDetail)
admin.site.register(OfficeLocation)
