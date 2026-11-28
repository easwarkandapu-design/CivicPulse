from django.core.management.base import BaseCommand
from apps.civic.models import Workspace,Department
class Command(BaseCommand):
    help='Create the standard CivicPulse city workspaces and starter departments.'
    def handle(self,*args,**options):
        departments=['Roads & Infrastructure','Water Supply','Sanitation','Drainage & Sewage','Electrical Maintenance']
        for name,code in [('Hyderabad','hyderabad'),('Bangalore','bangalore'),('Delhi','delhi'),('Mumbai','mumbai')]:
            workspace,_=Workspace.objects.get_or_create(code=code,defaults={'name':name})
            for department in departments: Department.objects.get_or_create(workspace=workspace,name=department)
            self.stdout.write(self.style.SUCCESS(f'Configured {workspace.name}'))
