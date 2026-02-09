import string
from django.db import models
from django.contrib.auth.hashers import make_password
#from django.contrib.postgres.fields import JSONField  # Assuming PostgreSQL; adjust if using another DB
from django.db.models import JSONField

class Employee(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # Custom ID as string
    im = models.CharField(max_length=255, verbose_name="Identifiant Matricule")
    last_name = models.CharField(max_length=255, verbose_name="nom")
    first_name = models.CharField(max_length=255, verbose_name="prenom")
    sex = models.CharField(max_length=1, choices=[('M', 'Male'), ('F', 'Female')], verbose_name="sexe")
    gender = models.CharField(max_length=255, verbose_name="genre")
    date_of_birth = models.DateField(verbose_name="date_naissance")
    age = models.IntegerField(verbose_name="age")
    age_group = models.CharField(max_length=255, verbose_name="classe_d_age")
    year_of_birth = models.IntegerField(verbose_name="annee_de_naissance")
    place_of_birth = models.CharField(max_length=255, verbose_name="lieux_de_naissance")
    retirement_year = models.IntegerField(verbose_name="annee_de_retraite")
    cin = models.CharField(max_length=255, verbose_name="CIN")
    cin_date_issue = models.DateField(verbose_name="date_de_delivrance")
    cin_place_issue = models.CharField(max_length=255, verbose_name="lieux_de_delivrance")
    cin_duplicate = models.BooleanField(default=False, verbose_name="duplicata")
    cin_duplicate_place = models.CharField(max_length=255, blank=True, null=True, verbose_name="lieux_de_duplicata")
    address = models.CharField(max_length=255, verbose_name="adresse")
    phone = models.CharField(max_length=20, verbose_name="contact")
    email = models.EmailField(verbose_name="e_mail")
    locality = models.CharField(max_length=255, verbose_name="localite")
    office_location = models.CharField(max_length=255, verbose_name="localite_bureau")
    payroll_location = models.CharField(max_length=255, verbose_name="localite_paie")
    qr_code_token = models.CharField(max_length=255, blank=True, null=True, verbose_name="QR_code_token")
    profile_photo = models.CharField(max_length=500, blank=True, null=True, verbose_name="photo_url")
    # Family
    marital_status = models.CharField(max_length=255, verbose_name="situation_matrimoniale")
    marital_status_ref = models.CharField(max_length=255, blank=True, null=True, verbose_name="ref_situation_matrimoniale")
    spouse_name = models.CharField(max_length=255, blank=True, null=True, verbose_name="nom_conjoint")
    spouse_function = models.CharField(max_length=255, blank=True, null=True, verbose_name="fonction_conjoint")
    spouse_ministry = models.CharField(max_length=255, blank=True, null=True, verbose_name="ministere_d_origine_du_conjoint")
    emergency_contact = models.CharField(max_length=255, verbose_name="personne_a_contacter_en_cas_d_urgence")
    # Career
    hire_date = models.DateField(verbose_name="date_d_embauche")
    seniority = models.IntegerField(verbose_name="anciennete")
    effective_date = models.DateField(verbose_name="date_d_effet")
    grade = models.CharField(max_length=255, verbose_name="grade")
    index = models.IntegerField(verbose_name="indice")
    corps_code = models.CharField(max_length=255, verbose_name="code_corps")
    corps_bd = models.CharField(max_length=255, verbose_name="corps_BD")
    latest_situation = models.CharField(max_length=255, verbose_name="derniere_situation")
    welcome_category = models.CharField(max_length=255, verbose_name="categorie_d_accueil")
    ode_category = models.CharField(max_length=255, verbose_name="categorie_ODE")
    chapter = models.CharField(max_length=255, verbose_name="chapitre")
    soa = models.CharField(max_length=255, verbose_name="SOA")
    diploma = models.CharField(max_length=255, verbose_name="diplome")
    recruitment_diploma = models.CharField(max_length=255, verbose_name="diplome_de_recrutement")
    specializations = JSONField(default=list, verbose_name="specialisations_et_ou_formation")
    career_path = models.CharField(max_length=255, verbose_name="parcours")
    languages = JSONField(default=list, verbose_name="langue_connues")
    honorary_distinctions = JSONField(default=list, verbose_name="distinctions_honorifique")
    payment_method = models.CharField(max_length=255, verbose_name="mode_paiement")
    bank = models.CharField(max_length=255, verbose_name="banque")
    augure_attachment = models.CharField(max_length=255, blank=True, null=True, verbose_name="rattachement_sur_augure")
    # Assignment
    direction_id = models.CharField(max_length=255, verbose_name="id_direction")
    direction_label = models.CharField(max_length=255)
    service_id = models.CharField(max_length=255, verbose_name="id_service")
    service_label = models.CharField(max_length=255)
    function_id = models.CharField(max_length=255, verbose_name="id_fonction")
    function_label = models.CharField(max_length=255)
    # System references
    user_id = models.CharField(max_length=255, blank=True, null=True, verbose_name="id_user")
    notification_id = models.CharField(max_length=255, blank=True, null=True, verbose_name="id_notification")
    # Status
    status = models.CharField(max_length=10, choices=[('active', 'Active'), ('inactive', 'Inactive'), ('on_leave', 'On Leave')], default='active', verbose_name="statut")

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

class Child(models.Model):
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='children')
    name = models.CharField(max_length=255, verbose_name="nom_de_l_enfant")
    sex = models.CharField(max_length=1, choices=[('M', 'Male'), ('F', 'Female')], verbose_name="sexe_de_l_enfant")
    date_of_birth = models.DateField(verbose_name="date_de_naissance_enfant")
    age = models.IntegerField(verbose_name="age_enfant")

    def __str__(self):
        return self.name


# ============================================================================
# DIRECTION
# ============================================================================
class Direction(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_direction (PK)
    name = models.CharField(max_length=255, verbose_name="libelle")
    code = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True, verbose_name="description")

    def __str__(self):
        return self.name


# ============================================================================
# SERVICE
# ============================================================================
class Service(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_service (PK)
    direction = models.ForeignKey(Direction, on_delete=models.CASCADE, verbose_name="id_direction")
    name = models.CharField(max_length=255, verbose_name="libelle")
    code = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True, verbose_name="description")

    def __str__(self):
        return self.name


# ============================================================================
# FONCTION
# ============================================================================
class Function(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_fonction (PK)
    service = models.ForeignKey(Service, on_delete=models.CASCADE, verbose_name="id_service")
    name = models.CharField(max_length=255, verbose_name="libelle")
    code = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.name


# ============================================================================
# CONTRAT
# ============================================================================
class Contract(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_contrat (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    type = models.CharField(max_length=10, choices=[('CDI', 'CDI'), ('CDD', 'CDD'), ('Stage', 'Stage'), ('Interim', 'Interim')], verbose_name="type_contrat")
    start_date = models.DateField(verbose_name="date_debut")
    end_date = models.DateField(blank=True, null=True, verbose_name="date_fin")
    status = models.CharField(max_length=10, choices=[('active', 'Active'), ('expired', 'Expired'), ('terminated', 'Terminated')], default='active', verbose_name="statut")

    def __str__(self):
        return f"{self.employee} - {self.type}"


# ============================================================================
# DOCUMENT_RH
# ============================================================================
class HRDocument(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_document (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    type = models.CharField(max_length=15, choices=[('cv', 'CV'), ('contract', 'Contract'), ('certificate', 'Certificate'), ('id', 'ID'), ('diploma', 'Diploma'), ('other', 'Other')], verbose_name="type_document")
    file_name = models.CharField(max_length=255, verbose_name="nom_fichier")
    file_url = models.URLField(verbose_name="url")
    upload_date = models.DateField(verbose_name="date_upload")
    comment = models.TextField(blank=True, null=True, verbose_name="commentaire")
    size = models.CharField(max_length=50)

    def __str__(self):
        return self.file_name


# ============================================================================
# TYPE_CONGE
# ============================================================================
class LeaveType(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_type_conge (PK)
    label = models.CharField(max_length=255, verbose_name="libelle")
    allowed_days = models.IntegerField(verbose_name="nb_jours_autorise")
    color = models.CharField(max_length=20, verbose_name="UI color for calendar")

    def __str__(self):
        return self.label


# ============================================================================
# COMPTEUR_CONGE
# ============================================================================
class LeaveCounter(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_compteur (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    year = models.IntegerField(verbose_name="annee")
    leaves_taken = models.IntegerField(verbose_name="conge_deja_pris")
    remaining = models.IntegerField(verbose_name="reliquat")
    verified = models.BooleanField(default=False, verbose_name="verification")

    def __str__(self):
        return f"{self.employee} - {self.year}"


# ============================================================================
# DEMANDE_CONGE
# ============================================================================
class LeaveRequest(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_demande (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    planning_id = models.CharField(max_length=255, blank=True, null=True, verbose_name="id_planning")
    type = models.ForeignKey(LeaveType, on_delete=models.CASCADE, verbose_name="id_type_conge")
    counter = models.ForeignKey(LeaveCounter, on_delete=models.CASCADE, blank=True, null=True, verbose_name="id_compteur")
    start_date = models.DateField(verbose_name="date_debut")
    end_date = models.DateField(verbose_name="date_fin")
    leave_year = models.IntegerField()
    place_of_enjoyment = models.CharField(max_length=255)
    reason = models.TextField(verbose_name="motif")
    status = models.CharField(max_length=10, choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')], default='pending', verbose_name="statut")
    manager_opinion = models.TextField(blank=True, null=True)
    manager_comment = models.TextField(blank=True, null=True)
    attachments = JSONField(default=list, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee_name} - {self.reason}"


# ============================================================================
# VALIDATION_CONGE
# ============================================================================
class LeaveValidation(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_validation (PK)
    request = models.ForeignKey(LeaveRequest, on_delete=models.CASCADE, verbose_name="id_demande")
    direction = models.ForeignKey(Direction, on_delete=models.CASCADE, verbose_name="id_direction")
    decision = models.CharField(max_length=10, choices=[('approved', 'Approved'), ('rejected', 'Rejected')], verbose_name="decision")
    comment = models.TextField(blank=True, null=True, verbose_name="commentaire")
    decision_date = models.DateField(verbose_name="date_decision")
    validator_name = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.request} - {self.decision}"


# ============================================================================
# PLANNING
# ============================================================================
class Planning(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_planning (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    date = models.DateField(verbose_name="date_jour")
    start_time = models.TimeField(verbose_name="heure_debut")
    end_time = models.TimeField(verbose_name="heure_fin")
    break_start = models.TimeField(blank=True, null=True)
    break_end = models.TimeField(blank=True, null=True)
    notes = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return f"{self.employee_name} - {self.date}"


# ============================================================================
# POINTAGE
# ============================================================================
class AttendanceRecord(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_pointage (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    date = models.DateField(verbose_name="date_pointage")
    entry_time = models.TimeField(blank=True, null=True, verbose_name="heure_entree")
    exit_time = models.TimeField(blank=True, null=True, verbose_name="heure_sortie")
    device = models.CharField(max_length=255, blank=True, null=True)
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    status = models.CharField(max_length=10, choices=[('present', 'Present'), ('absent', 'Absent'), ('late', 'Late'), ('half_day', 'Half Day')], verbose_name="statut")

    def __str__(self):
        return f"{self.employee_name} - {self.date}"


# ============================================================================
# UTILISATEUR
# ============================================================================
class SystemUser(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_user (PK)
    username = models.CharField(max_length=255)
    email = models.EmailField()
    password = models.CharField(max_length=255, blank=True, null=True)  # Use Django's password field
    role = models.CharField(max_length=10, choices=[('admin', 'Admin'), ('manager', 'Manager'), ('employee', 'Employee')])
    role_id = models.CharField(max_length=255, verbose_name="id_role")
    admin = models.ForeignKey('Admin', on_delete=models.CASCADE, blank=True, null=True, verbose_name="id_admin")
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, blank=True, null=True, verbose_name="id_employe")

    def save(self, *args, **kwargs):
        if self.password and not self.password.startswith('pbkdf2_sha256$'):
            self.password = make_password(self.password)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.username


# ============================================================================
# ROLE
# ============================================================================
class Role(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_role (PK)
    name = models.CharField(max_length=255, verbose_name="libelle")
    permissions = JSONField(default=list)

    def __str__(self):
        return self.name


# ============================================================================
# ADMIN
# ============================================================================
class Admin(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_admin (PK)
    first_name = models.CharField(max_length=255, verbose_name="nom")
    last_name = models.CharField(max_length=255, verbose_name="prénom")
    email = models.EmailField(verbose_name="e_mail")
    phone = models.CharField(max_length=20, verbose_name="contact")

    def __str__(self):
        return f"{self.first_name} {self.last_name}"


# ============================================================================
# NOTIFICATION
# ============================================================================
class Notification(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_notification (PK)
    direction = models.ForeignKey(Direction, on_delete=models.CASCADE, blank=True, null=True, verbose_name="id_direction")
    type = models.CharField(max_length=15, choices=[('leave', 'Leave'), ('document', 'Document'), ('attendance', 'Attendance'), ('system', 'System'), ('announcement', 'Announcement')], verbose_name="type")
    title = models.CharField(max_length=255, verbose_name="titre")
    message = models.TextField(verbose_name="message")
    link = models.URLField(blank=True, null=True, verbose_name="lien")
    read = models.BooleanField(default=False, verbose_name="lu")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="date_creation")

    def __str__(self):
        return self.title


# ============================================================================
# MEDICAL VISIT
# ============================================================================
class MedicalVisit(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_visite (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    date = models.DateField(verbose_name="date_visite")
    doctor = models.CharField(max_length=255, verbose_name="médecin")
    diagnosis = models.TextField(verbose_name="diagnostic")
    prescription = models.ForeignKey('Prescription', on_delete=models.CASCADE, blank=True, null=True, verbose_name="id_ordonnance")

    def __str__(self):
        return f"{self.employee_name} - {self.date}"


# ============================================================================
# MEDICAMENT
# ============================================================================
class Medication(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_medicament (PK)
    name = models.CharField(max_length=255, verbose_name="nom")
    dosage = models.CharField(max_length=255, verbose_name="dosage")
    form = models.CharField(max_length=255, verbose_name="forme")
    stock = models.IntegerField(verbose_name="stock")
    expiration_date = models.DateField(verbose_name="date_expiration")
    unit = models.CharField(max_length=255, verbose_name="unite")

    def __str__(self):
        return self.name


# ============================================================================
# ORDONNANCE
# ============================================================================
class Prescription(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_ordonnance (PK)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    date = models.DateField(verbose_name="date_creation")
    diagnosis = models.TextField(verbose_name="diagnostique")
    prescriber = models.CharField(max_length=255, verbose_name="prescripteur")

    def __str__(self):
        return f"{self.employee_name} - {self.date}"


# ============================================================================
# DEMANDE_PRESCRIPTION
# ============================================================================
class PrescriptionRequest(models.Model):
    id = models.CharField(max_length=255, primary_key=True)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name="id_employe")
    employee_name = models.CharField(max_length=255)
    date = models.DateField()
    diagnosis = models.TextField()
    prescriber = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=10, choices=[('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')], default='pending')
    manager_opinion = models.TextField(blank=True, null=True)
    manager_comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee_name} - {self.diagnosis}"


# ============================================================================
# DETAIL (Prescription Detail)
# ============================================================================
class PrescriptionDetail(models.Model):
    id = models.CharField(max_length=255, primary_key=True)  # id_detail (PK)
    prescription = models.ForeignKey(Prescription, on_delete=models.CASCADE, verbose_name="id_ordonnance")
    medication = models.ForeignKey(Medication, on_delete=models.CASCADE, verbose_name="id_medicament")
    medication_name = models.CharField(max_length=255, verbose_name="medication name for display")
    quantity = models.IntegerField(verbose_name="quantite")
    dosage = models.CharField(max_length=255, verbose_name="posologie")
    stock = models.IntegerField(blank=True, null=True)
    expiration_date = models.DateField(blank=True, null=True)

    def __str__(self):
        return f"{self.prescription} - {self.medication_name}"


# ============================================================================
# OFFICE LOCATIONS & GEOLOCATION
# ============================================================================
class OfficeLocation(models.Model):
    id = models.CharField(max_length=255, primary_key=True)
    name = models.CharField(max_length=255)
    latitude = models.FloatField()
    longitude = models.FloatField()
    radius = models.IntegerField(verbose_name="in meters")
    address = models.CharField(max_length=255)

    def __str__(self):
        return self.name
        return self.name
