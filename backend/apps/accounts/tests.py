from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from apps.civic.models import Workspace,Complaint
User=get_user_model()
class CivicAPITests(TestCase):
    def setUp(self):
        self.workspace=Workspace.objects.create(name='Hyderabad',code='hyderabad')
        self.user=User.objects.create_user(username='citizen',password='StrongPass123!',workspace=self.workspace)
        self.client=APIClient(); self.client.force_authenticate(self.user)
    def test_citizen_can_create_and_list_own_complaint(self):
        response=self.client.post('/api/complaints/',{'title':'Broken road near park','description':'Large pothole','category':'ROAD','workspace':self.workspace.id,'address':'Madhapur, Hyderabad'},format='json')
        self.assertEqual(response.status_code,201)
        self.assertTrue(response.data['ticket_id'].startswith('CC-'))
        self.assertEqual(self.client.get('/api/complaints/').status_code,200)
    def test_citizen_cannot_read_another_users_complaint(self):
        other=User.objects.create_user(username='other',password='StrongPass123!')
        complaint=Complaint.objects.create(title='Private report',description='Details',category='ROAD',workspace=self.workspace,citizen=other,address='Hyderabad')
        self.assertEqual(self.client.get(f'/api/complaints/{complaint.id}/').status_code,404)
    def test_workspace_list_is_public(self):
        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get('/api/workspaces/').status_code,200)
