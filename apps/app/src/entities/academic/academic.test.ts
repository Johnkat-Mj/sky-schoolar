import assert from 'node:assert/strict'
import { test } from 'node:test'

import { mapAcademicClass } from './mappers.ts'
import { academicKeys } from './query-keys.ts'

void test('academic classes keep their real scope references', () => {
  const academicClass = mapAcademicClass({
    id: 'class-1',
    schoolYearId: 'year-1',
    sectionId: 'section-1',
    levelId: 'level-1',
    classOptionId: null,
    name: '6e A',
    room: 'B12',
    capacity: 35,
    headTeacherName: null,
    status: 'active',
  })
  assert.equal(academicClass.sectionId, 'section-1')
  assert.equal(academicClass.levelId, 'level-1')
})

void test('academic query keys isolate server filters', () => {
  assert.notDeepEqual(
    academicKeys.classes('school-1', { sectionId: 'a' }),
    academicKeys.classes('school-1', { sectionId: 'b' }),
  )
})
