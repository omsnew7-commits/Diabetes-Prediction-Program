# Security Specification for Emotional Matrix

## 1. Data Invariants and Integrity Rules

- **User Ownership Isolation**: Every data resource (`MoodEntry`, `CustomTag`) MUST absolutely belong to the authenticated user owning the path variable (`/users/{userId}`). No authenticated user can access, query, or mutate anyone else's ledger.
- **Strict Shapes and Map Sizes**: Entries and Tags must strictly declare their keys and must not contain dynamic "shadow properties" (such as privilege escalation flags or custom fields).
- **Immortal Field Invariant**: Key structural properties (`id`, `userId`, `date`) are immutable once created and can never be modified.
- **Domain Value Validation**:
  - `energyLevel` must be an integer between 1 and 5.
  - `sleepHours` must be a real number between 0 and 24.
  - String inputs must verify strict boundary constraints (e.g., notes under 5000 characters).
  - List fields (like `activities`) must contain only valid string identifiers and remain under size limit 100.

---

## 2. The "Dirty Dozen" Threat Payloads

### Payload 1: UserId Spoof Attempt
An attacker tries to post a `MoodEntry` with their own authentic user credentials but sets the internal `userId` to a target victim's UID to poison their analytics or logs.
```json
{
  "id": "mood-attacker",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 5,
  "sleepHours": 8,
  "userId": "victim_uid_123"
}
```

### Payload 2: Shadow Key Privilege Escalation
An attacker attempts to set an unmapped field `isAdmin: true` inside a user document or entry configuration to bypass security gates.
```json
{
  "id": "mood-escalate",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 5,
  "sleepHours": 8,
  "userId": "attacker_uid_456",
  "isAdmin": true
}
```

### Payload 3: ID Poisoning (Resource Exhaustion)
An attacker publishes a document with an ID string that is 200KB long to exhaust index storage or disrupt querying engines.
```json
{
  "id": "mood-extremely-long-poisonous-id-here-repeating-ten-thousand-times...",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 5,
  "sleepHours": 8,
  "userId": "attacker_uid_456"
}
```

### Payload 4: Invalid Domain boundary - Energy level Too High
An attacker attempts to register an illegal `energyLevel` score of 10.
```json
{
  "id": "mood-bad-energy",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 10,
  "sleepHours": 8,
  "userId": "attacker_uid_456"
}
```

### Payload 5: Invalid Domain boundary - Sleep Hours Negative
An attacker attempts to write negative sleep hours in order to break aggregate dashboard averages.
```json
{
  "id": "mood-bad-sleep",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 3,
  "sleepHours": -5,
  "userId": "attacker_uid_456"
}
```

### Payload 6: Array Type Poisoning
An attacker inputs a set of numbers as active tags in the `activities` list instead of strings.
```json
{
  "id": "mood-bad-array",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [123, 456, 789],
  "energyLevel": 4,
  "sleepHours": 7,
  "userId": "attacker_uid_456"
}
```

### Payload 7: Path and Parameter Mismatch
An attacker tries to write custom tags belonging to a path `/users/attacker_uid/tags/tag-1` with an internal fields matching `userId: "victim_uid"`.
```json
{
  "id": "tag-1",
  "label": "Hacked Label",
  "color": "rose",
  "userId": "victim_uid"
}
```

### Payload 8: Immortal Field Modification (id field change)
During an entry update, an attacker attempts to mutate the internal document `id` field value.
```json
{
  "id": "new-different-id",
  "timestamp": "2026-05-27T12:30:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 4,
  "sleepHours": 8,
  "userId": "attacker_uid"
}
```

### Payload 9: Immortal Field Modification (userId field change)
During an update, the attacker tries to reassign the entry's `userId` property to an innocent third party.
```json
{
  "id": "mood-existing",
  "timestamp": "2026-05-27T12:30:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 4,
  "sleepHours": 7,
  "userId": "victim_uid"
}
```

### Payload 10: Immortal Field Modification (date field change)
A bad actor attempts to alter the entry calendar `date` field, which should remain locked after initial log selection.
```json
{
  "id": "mood-existing",
  "timestamp": "2026-05-27T12:30:00Z",
  "date": "2026-01-01",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 4,
  "sleepHours": 7,
  "userId": "attacker_uid"
}
```

### Payload 11: Note Over-sizing (Denial of Ledger)
An attacker submits a reflection note with 1,000,000 characters of junk to stress-test Firestore limits.
```json
{
  "id": "mood-oversized",
  "timestamp": "2026-05-27T12:00:00Z",
  "date": "2026-05-27",
  "moodId": "rad",
  "activities": [],
  "energyLevel": 4,
  "sleepHours": 7,
  "userId": "attacker_uid_456",
  "note": "A very large repeated pattern..."
}
```

### Payload 12: Cross-user Access (Read Leak)
An authenticated user triggers a list or find operation directed at a victim's collection path (e.g., requesting `/users/victim_uid/entries`). This must be strictly rejected at the rule level.
```json
// Targeted path: /users/victim_uid/entries
// Expected Result: PERMISSION_DENIED
```

---

## 3. Threat Verification Test Suite

This TypeScript mock test suite asserts that the rules successfully defend against all twelve Dirty Dozen payloads.

```typescript
import { assertFails, assertSucceeds, initializeTestEnvironment, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'climbing-caldron-707pf',
    firestore: {
      rules: readFileSync('firestore.rules', 'utf8'),
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe('Emotional Matrix Firestore Security Rules', () => {
  const victimUid = 'victim_uid_123';
  const attackerUid = 'attacker_uid_456';

  describe('Mood Entries Block', () => {
    it('Blocks Payload 1 (UserId Spoof)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-attacker');
      await assertFails(ref.set({
        id: 'mood-attacker',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 5,
        sleepHours: 8,
        userId: victimUid
      }));
    });

    it('Blocks Payload 2 (Shadow Key Expansion)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-escalate');
      await assertFails(ref.set({
        id: 'mood-escalate',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 5,
        sleepHours: 8,
        userId: attackerUid,
        isAdmin: true
      }));
    });

    it('Blocks Payload 3 (ID Poisoning size limit)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const longId = 'a'.repeat(200);
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc(longId);
      await assertFails(ref.set({
        id: longId,
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 5,
        sleepHours: 8,
        userId: attackerUid
      }));
    });

    it('Blocks Payload 4 (Energy level Too High)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-bad');
      await assertFails(ref.set({
        id: 'mood-bad',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 10,
        sleepHours: 8,
        userId: attackerUid
      }));
    });

    it('Blocks Payload 5 (Negative Sleep Hours)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-bad');
      await assertFails(ref.set({
        id: 'mood-bad',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 3,
        sleepHours: -5,
        userId: attackerUid
      }));
    });

    it('Blocks Payload 6 (Array Type Injection)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-bad');
      await assertFails(ref.set({
        id: 'mood-bad',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [123, 456],
        energyLevel: 4,
        sleepHours: 7,
        userId: attackerUid
      }));
    });

    it('Blocks Payload 11 (Oversized custom note string)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-bad');
      await assertFails(ref.set({
        id: 'mood-bad',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 4,
        sleepHours: 7,
        userId: attackerUid,
        note: 'a'.repeat(6000)
      }));
    });

    it('Enforces Immutable Fields on Update (Payload 8, 9, 10)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('entries').doc('mood-doc');
      
      // Establish valid template
      await assertSucceeds(ref.set({
        id: 'mood-doc',
        timestamp: new Date().toISOString(),
        date: '2026-05-27',
        moodId: 'rad',
        activities: [],
        energyLevel: 4,
        sleepHours: 7,
        userId: attackerUid,
        note: 'Initial'
      }));

      // Attacking ID change (Payload 8)
      await assertFails(ref.update({ id: 'mood-hacked-id' }));

      // Attacking User ID change (Payload 9)
      await assertFails(ref.update({ userId: victimUid }));

      // Attacking Date change (Payload 10)
      await assertFails(ref.update({ date: '2026-01-01' }));
    });
  });

  describe('Tags Block', () => {
    it('Blocks Payload 7 (Tag Path / ID Mismatch)', async () => {
      const db = testEnv.authenticatedContext(attackerUid).firestore();
      const ref = db.collection('users').doc(attackerUid).collection('tags').doc('tag-1');
      await assertFails(ref.set({
        id: 'tag-1',
        label: 'Illegal',
        color: 'rose',
        userId: victimUid
      }));
    });
  });

  describe('Cross-User Leak Blocks', () => {
    it('Blocks Payload 12 (Cross-user collection reading)', async () => {
      const victimDb = testEnv.authenticatedContext(attackerUid).firestore();
      const targetQuery = victimDb.collection('users').doc(victimUid).collection('entries');
      await assertFails(targetQuery.get());
    });
  });
});
```
