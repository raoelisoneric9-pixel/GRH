# Generated manually for renaming password_hash to password

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('api', '0003_remove_attendancerecord_mode'),
    ]

    operations = [
        migrations.RenameField(
            model_name='systemuser',
            old_name='password_hash',
            new_name='password',
        ),
    ]
