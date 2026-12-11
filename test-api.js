/**
 * BloodBridge Automated API Test Suite
 * Tests all core backend endpoints, authentication, authorization, role guards, and CRUD.
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:5050/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const res = await fetch(url, {
    ...options,
    headers,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

let passedTests = 0;
let totalTests = 0;

function assert(condition, testName, extraInfo = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${testName}`);
  } else {
    console.error(`  [FAIL] ${testName} ${extraInfo}`);
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log(' Starting BloodBridge Backend API Verification Suite');
  console.log('======================================================\n');

  // 1. Health check
  console.log('[1] Testing System Health...');
  const health = await request('/health');
  assert(health.status === 200 && health.data.status === 'ok', 'Health check returns status 200');

  // 2. Authentication: Login existing admin & seeker
  console.log('\n[2] Testing Authentication & Token Generation...');
  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@bloodbridge.org', password: 'admin123' }),
  });
  assert(adminLogin.status === 200 && adminLogin.data.token, 'Admin login succeeds with JWT');
  const adminToken = adminLogin.data?.token;

  const wrongLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@bloodbridge.org', password: 'wrongpassword' }),
  });
  assert(wrongLogin.status === 401, 'Wrong password rejected with 401');

  const seekerLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'tanvir.seeker@example.com', password: 'password123' }),
  });
  assert(seekerLogin.status === 200 && seekerLogin.data.user.role === 'seeker', 'Seeker login succeeds');
  const seekerToken = seekerLogin.data?.token;

  const donorLogin = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'rahim.donor@example.com', password: 'password123' }),
  });
  assert(donorLogin.status === 200 && donorLogin.data.user.role === 'donor', 'Donor login succeeds');
  const donorToken = donorLogin.data?.token;

  // 3. User Registration
  console.log('\n[3] Testing User Registration...');
  const testEmail = `test.user.${Date.now()}@example.com`;
  const registerRes = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'Test Donor Auto',
      email: testEmail,
      password: 'password123',
      role: 'donor',
      blood_group: 'B+',
      district: 'Dhaka',
      area: 'Banani',
      contact_number: '+8801700998877',
    }),
  });
  assert(registerRes.status === 201 && registerRes.data.user.email === testEmail, 'New donor registration succeeds');

  const dupRegister = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'Duplicate',
      email: testEmail,
      password: 'password123',
      role: 'donor',
    }),
  });
  assert(dupRegister.status === 409, 'Duplicate email registration rejected with 409');

  const adminRegisterAttempt = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      full_name: 'Fake Admin',
      email: `fake.admin.${Date.now()}@example.com`,
      password: 'password123',
      role: 'admin',
    }),
  });
  assert(adminRegisterAttempt.status === 400 || adminRegisterAttempt.status === 403, 'Public registration as admin rejected with 400/403');

  // 4. Token verification & Protected routes
  console.log('\n[4] Testing Protected Route Guards & Auth Middleware...');
  const meWithToken = await request('/auth/me', {
    headers: { Authorization: `Bearer ${donorToken}` },
  });
  assert(meWithToken.status === 200 && meWithToken.data.user.email === 'rahim.donor@example.com', 'GET /auth/me returns authenticated user');

  const meNoToken = await request('/auth/me');
  assert(meNoToken.status === 401, 'GET /auth/me without token rejected with 401');

  // 5. Donor Search & Profile CRUD
  console.log('\n[5] Testing Donor Search & Donor Profile CRUD...');
  const allDonors = await request('/donors');
  assert(allDonors.status === 200 && allDonors.data.donors.length > 0, 'Public GET /donors retrieves donors list');

  const filteredDonors = await request('/donors?blood_group=O+');
  const allOPlus = filteredDonors.data?.donors?.every((d) => d.blood_group === 'O+');
  assert(filteredDonors.status === 200 && allOPlus, 'GET /donors?blood_group=O+ filters accurately');

  const myDonorProfile = await request('/donors/my', {
    headers: { Authorization: `Bearer ${donorToken}` },
  });
  assert(myDonorProfile.status === 200 && myDonorProfile.data.profile.blood_group === 'O+', 'Donor can view own profile');

  const updateProfile = await request('/donors/my', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${donorToken}` },
    body: JSON.stringify({
      blood_group: 'O+',
      district: 'Dhaka',
      area: 'Dhanmondi 27',
      contact_number: '+8801711000001',
      availability_status: 'Available',
    }),
  });
  assert(updateProfile.status === 200 && updateProfile.data.profile.area === 'Dhanmondi 27', 'Donor can update own profile');

  // 6. Blood Requests CRUD
  console.log('\n[6] Testing Blood Requests CRUD...');
  const allRequests = await request('/requests');
  assert(allRequests.status === 200 && allRequests.data.requests.length > 0, 'GET /requests retrieves active requests');

  const createReq = await request('/requests', {
    method: 'POST',
    headers: { Authorization: `Bearer ${seekerToken}` },
    body: JSON.stringify({
      blood_group: 'AB-',
      district: 'Dhaka',
      area: 'Gulshan',
      hospital_name: 'United Hospital',
      units_required: 2,
      required_date: '2026-12-01',
      contact_number: '+8801799112233',
      additional_message: 'Automated test blood request',
    }),
  });
  assert(createReq.status === 201 && createReq.data.request.blood_group === 'AB-', 'Seeker can create blood request');
  const createdRequestId = createReq.data?.request?.id;

  const updateReq = await request(`/requests/${createdRequestId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${seekerToken}` },
    body: JSON.stringify({
      blood_group: 'AB-',
      district: 'Dhaka',
      area: 'Gulshan 2',
      hospital_name: 'United Hospital Main',
      units_required: 3,
      required_date: '2026-12-02',
      contact_number: '+8801799112233',
      additional_message: 'Updated urgency note',
    }),
  });
  assert(updateReq.status === 200 && updateReq.data.request.units_required === 3, 'Seeker can update pending request');

  const unauthorizedEdit = await request(`/requests/${createdRequestId}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${donorToken}` }, // Donor shouldn't edit seeker's request
    body: JSON.stringify({
      blood_group: 'AB-',
      district: 'Dhaka',
      area: 'Hacked Area',
      units_required: 1,
      required_date: '2026-12-02',
      contact_number: '+8801799112233',
    }),
  });
  assert(unauthorizedEdit.status === 403, 'Unauthorized user editing request rejected with 403');

  // 7. Donor Response to Request
  console.log('\n[7] Testing Donor Responses...');
  const respondRes = await request('/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${donorToken}` },
    body: JSON.stringify({
      request_id: createdRequestId,
      response_status: 'Accepted',
      message: 'I can donate on that date.',
    }),
  });
  assert(respondRes.status === 201 || respondRes.status === 200, 'Donor can respond to blood request');

  const myResponses = await request('/responses/my', {
    headers: { Authorization: `Bearer ${donorToken}` },
  });
  assert(myResponses.status === 200 && myResponses.data.responses.length > 0, 'Donor can view their responses');

  // 8. Admin Security & Moderation
  console.log('\n[8] Testing Admin Authorization & Controls...');
  const seekerAdminAttempt = await request('/admin/dashboard', {
    headers: { Authorization: `Bearer ${seekerToken}` },
  });
  assert(seekerAdminAttempt.status === 403, 'Ordinary seeker accessing /admin/dashboard blocked with 403');

  const adminDashboard = await request('/admin/dashboard', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(adminDashboard.status === 200 && adminDashboard.data.stats.total_users > 0, 'Admin accesses dashboard statistics');

  const adminUsers = await request('/admin/users', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(adminUsers.status === 200 && adminUsers.data.users.length > 0, 'Admin can view all users');

  // Cleanup created test request
  const deleteReq = await request(`/requests/${createdRequestId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert(deleteReq.status === 200, 'Admin/Seeker can delete blood request');

  console.log('\n======================================================');
  console.log(` Summary: ${passedTests}/${totalTests} tests passed (${Math.round((passedTests/totalTests)*100)}%)`);
  console.log('======================================================\n');

  if (passedTests === totalTests) {
    console.log('🎉 ALL BACKEND API TESTS PASSED SUCCESSFULLY!\n');
    process.exit(0);
  } else {
    console.error('⚠️ Some tests failed. Review details above.\n');
    process.exit(1);
  }
}

// Wait 1.5 seconds for server to be responsive
setTimeout(runTests, 1500);
