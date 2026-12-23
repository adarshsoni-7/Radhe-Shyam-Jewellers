import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftRulesPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');

function readActiveRules(): string {
  if (fs.existsSync(rulesPath)) {
    return fs.readFileSync(rulesPath, 'utf8');
  }
  return fs.readFileSync(draftRulesPath, 'utf8');
}

test('firebase-blueprint.json strictly adheres to schema and covers all Phase 6 collections', () => {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
    entities: Record<string, unknown>;
    firestore: Record<string, { schema: { $ref: string }; description: string }>;
  };

  const expectedCollections = [
    '/products/{productId}',
    '/inventory/{variantKey}',
    '/users/{userId}',
    '/users/{userId}/addresses/{addressId}',
    '/users/{userId}/cart/{lineId}',
    '/orders/{orderId}',
    '/auditLogs/{logId}',
    '/admins/{adminId}',
  ];

  for (const collectionPath of expectedCollections) {
    assert.ok(blueprint.firestore[collectionPath], `Missing blueprint path ${collectionPath}`);
    const refName = blueprint.firestore[collectionPath].schema.$ref.replace('#/entities/', '');
    assert.ok(blueprint.entities[refName], `Missing entity definition ${refName}`);
  }
});

test('Firestore rules enforce global default-deny catch-all as the first rule block', () => {
  const rules = readActiveRules();
  assert.match(rules, /rules_version\s*=\s*'2';/);
  const docMatchIdx = rules.indexOf('match /databases/{database}/documents');
  const catchAllIdx = rules.indexOf('match /{document=**}');
  const firstCollectionIdx = rules.indexOf('match /admins/{adminId}');
  assert.ok(docMatchIdx > -1 && catchAllIdx > docMatchIdx && catchAllIdx < firstCollectionIdx);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #1 & #2: blocks shadow fields and self-assigned admin roles on users', () => {
  const rules = readActiveRules();
  assert.match(rules, /function isValidUserProfile\(data, expectedUid\)/);
  assert.match(rules, /data\.keys\(\)\.hasOnly\(\['uid', 'email', 'fullName', 'phone', 'photoUrl', 'role', 'createdAt', 'updatedAt'\]\)/);
  assert.match(rules, /incoming\(\)\.role == 'customer'/);
  assert.match(rules, /incoming\(\)\.role == existing\(\)\.role/);
});

test('Dirty Dozen #3: email spoofing blocked by email_verified == true requirement', () => {
  const rules = readActiveRules();
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /function isBootstrapAdmin\(\)\s*\{\s*return isVerifiedUser\(\) && request\.auth\.token\.email == 'laxmigawalani@gmail\.com';/);
});

test('Dirty Dozen #4 & #5: PII isolated and list queries enforce resource.data ownership', () => {
  const rules = readActiveRules();
  assert.doesNotMatch(rules, /allow read:\s*if isSignedIn\(\)/);
  assert.doesNotMatch(rules, /allow list:\s*if isSignedIn\(\);/);
  assert.match(rules, /allow list: if isSignedIn\(\) && \(resource\.data\.userId == request\.auth\.uid \|\| isAdmin\(\)\);/);
  assert.match(rules, /allow get: if isSignedIn\(\) && isValidId\(userId\) && \(isOwner\(userId\) \|\| isAdmin\(\)\);/);
});

test('Dirty Dozen #6, #7, #8: order payment spoofing, terminal state tampering, and price mutation blocked', () => {
  const rules = readActiveRules();
  assert.match(rules, /incoming\(\)\.paymentStatus == 'pending-gateway'/);
  assert.match(rules, /incoming\(\)\.paymentStatus == 'cod-confirmed'/);
  assert.match(rules, /!\(existing\(\)\.orderStatus in \['delivered', 'cancelled', 'returned'\]\)/);
  assert.match(rules, /incoming\(\)\.totalAmount == existing\(\)\.totalAmount/);
  assert.match(rules, /incoming\(\)\.diff\(existing\(\)\)\.affectedKeys\(\)\.hasOnly\(\['orderStatus', 'updatedAt'\]\)/);
});

test('Dirty Dozen #9: inventory deduction enforces atomic existsAfter/getAfter order check', () => {
  const rules = readActiveRules();
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/orders\/\$\(incoming\(\)\.lastOrderId\)\)/);
  assert.match(rules, /getAfter\(\/databases\/\$\(database\)\/documents\/orders\/\$\(incoming\(\)\.lastOrderId\)\)\.data\.userId == request\.auth\.uid/);
});

test('Dirty Dozen #10, #11, #12: ID poisoning, client timestamp backdating, and audit log mutation blocked', () => {
  const rules = readActiveRules();
  assert.match(rules, /function isValidId\(id\)/);
  assert.match(rules, /id\.matches\('\^\[a-zA-Z0-9_\\\\-\]\+\$'\)/);
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /match \/auditLogs\/\{logId\}[\s\S]*allow update: if false;[\s\S]*allow delete: if false;/);
});

test('Phase 7 Reviews: enforces server-verified delivered order check, single vote atomicity, and admin-only moderation', () => {
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as {
    entities: Record<string, unknown>;
    firestore: Record<string, { schema: { $ref: string } }>;
  };
  for (const colPath of [
    '/reviews/{reviewId}',
    '/reviews/{reviewId}/votes/{voterUid}',
    '/reviews/{reviewId}/reports/{reporterUid}',
    '/reviews/{reviewId}/moderationHistory/{entryId}',
  ]) {
    assert.ok(blueprint.firestore[colPath], `Missing blueprint path ${colPath}`);
  }

  const rules = readActiveRules();
  assert.match(rules, /function isServerVerifiedPurchaseOrder\(data\)/);
  assert.match(rules, /get\(\/databases\/\$\(database\)\/documents\/orders\/\$\(data\.orderId\)\)\.data\.orderStatus == 'delivered'/);
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/reviews\/\$\(reviewId\)\/votes\/\$\(request\.auth\.uid\)\)/);
  assert.match(rules, /existsAfter\(\/databases\/\$\(database\)\/documents\/reviews\/\$\(reviewId\)\/reports\/\$\(request\.auth\.uid\)\)/);
  assert.match(rules, /incoming\(\)\.overallRating == existing\(\)\.overallRating/);
  assert.match(rules, /match \/moderationHistory\/\{entryId\}[\s\S]*allow update: if false;[\s\S]*allow delete: if false;/);
});
