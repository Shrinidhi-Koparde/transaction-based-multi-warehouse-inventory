import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRANSFER_STATUS, canTransition } from '../src/utils/transferWorkflow.js';
import { ROLES, normalizeRole, hasPermission } from '../src/utils/roles.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const backendRoot = resolve(root, '..', 'backend');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}

// 1. Verify Flask route files match aligned frontend service endpoints
const authRoutes = readFileSync(resolve(backendRoot, 'app/routes/auth_routes.py'), 'utf8');
const transferRoutes = readFileSync(resolve(backendRoot, 'app/routes/transfer_routes.py'), 'utf8');
const monitoringRoutes = readFileSync(resolve(backendRoot, 'app/routes/monitoring_routes.py'), 'utf8');
const backendInit = readFileSync(resolve(backendRoot, 'app/__init__.py'), 'utf8');

const authServiceSrc = readFileSync(resolve(root, 'src/services/authService.js'), 'utf8');
const transferServiceSrc = readFileSync(resolve(root, 'src/services/transferService.js'), 'utf8');
const apiServiceSrc = readFileSync(resolve(root, 'src/services/api.js'), 'utf8');

check('Backend initializes Flask-CORS for /api/*', () => {
  assert.match(backendInit, /from flask_cors import CORS/);
  assert.match(backendInit, /CORS\(/);
  assert.match(backendInit, /r"\/api\/\*"/);
});

check('Auth routes & frontend authService contracts match', () => {
  assert.match(authRoutes, /@auth_bp\.route\("\/login", methods=\["POST"\]\)/);
  assert.match(authRoutes, /@auth_bp\.route\("\/me", methods=\["GET"\]\)/);
  assert.match(authRoutes, /@auth_bp\.route\("\/logout", methods=\["POST"\]\)/);
  assert.match(authRoutes, /"access_token": access_token/);
  assert.match(authServiceSrc, /data\?\.access_token/);
  assert.match(authServiceSrc, /rawUser\.user_id/);
  assert.match(authServiceSrc, /rawUser\.warehouse_id/);
});

check('Transfer approval/rejection routes & payloads match', () => {
  assert.match(transferRoutes, /\/<int:transfer_id>\/approve/);
  assert.match(transferRoutes, /data\.get\("note"\)/);
  assert.match(transferRoutes, /\/<int:transfer_id>\/reject/);
  assert.match(transferRoutes, /data\.get\("reason"\)/);
  assert.match(transferServiceSrc, /\/transfers\/\$\{transferId\}\/approve/);
  assert.match(transferServiceSrc, /note:\s*cleanNote/);
  assert.match(transferServiceSrc, /\/transfers\/\$\{transferId\}\/reject/);
  assert.match(transferServiceSrc, /reason:\s*finalReason/);
});

check('E3 allocation-scoped reserve/pickup/receive routes & event_key match', () => {
  assert.match(transferRoutes, /\/allocations\/<int:allocation_id>\/reserve/);
  assert.match(transferRoutes, /\/allocations\/<int:allocation_id>\/pickup/);
  assert.match(transferRoutes, /\/allocations\/<int:allocation_id>\/receive/);
  assert.match(transferRoutes, /data\.get\("event_key"\)/);
  assert.match(transferServiceSrc, /\/transfers\/allocations\/\$\{allocationId\}\/reserve/);
  assert.match(transferServiceSrc, /\/transfers\/allocations\/\$\{allocationId\}\/pickup/);
  assert.match(transferServiceSrc, /\/transfers\/allocations\/\$\{allocationId\}\/receive/);
  assert.match(transferServiceSrc, /event_key:\s*key/);
});

check('Monitoring & health endpoints align across backend and frontend', () => {
  assert.match(backendInit, /@app\.route\("\/api\/health"/);
  assert.match(monitoringRoutes, /\/transfers\/<int:transfer_id>/);
  assert.match(monitoringRoutes, /\/summary/);
  assert.match(apiServiceSrc, /apiClient\.get\('\/health'\)/);
  assert.match(transferServiceSrc, /apiClient\.get\('\/monitoring\/summary'\)/);
  assert.match(transferServiceSrc, /apiClient\.get\(`\/monitoring\/transfers\/\$\{transferId\}`\)/);
});

check('Workflow supports backend PROPOSED status alongside PENDING_APPROVAL', () => {
  assert.equal(canTransition(TRANSFER_STATUS.PROPOSED, TRANSFER_STATUS.APPROVED), true);
  assert.equal(canTransition(TRANSFER_STATUS.PROPOSED, TRANSFER_STATUS.REJECTED), true);
  assert.equal(canTransition(TRANSFER_STATUS.PROPOSED, TRANSFER_STATUS.RECEIVED), false);
});

check('RBAC normalizes exact backend role "Admin" from create_admin.py', () => {
  assert.equal(normalizeRole('Admin'), ROLES.ADMIN);
  assert.equal(hasPermission('Admin', 'APPROVE_TRANSFERS'), true);
  assert.equal(hasPermission('Admin', 'RESERVE_STOCK'), true);
});

check('E2 scoring weights match backend scoring.py (0.40/0.25/0.20/0.15)', () => {
  const scoringPy = readFileSync(
    resolve(backendRoot, 'app/engines/e2_warehouse_optimization/scoring.py'),
    'utf8'
  );
  assert.match(scoringPy, /0\.40 \* demand/);
  assert.match(scoringPy, /0\.25 \* distance/);
  assert.match(scoringPy, /0\.20 \* capacity/);
  assert.match(scoringPy, /0\.15 \* reliability/);
});

console.log(`\nAll ${passed} API contract verification checks passed.`);
