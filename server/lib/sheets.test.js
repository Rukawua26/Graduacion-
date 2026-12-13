import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFamilies } from './sheets.js';

test('auxiliary groups display every member without changing their key or seats', () => {
  const [family] = buildFamilies([
    ['Grupo', 'Nombres', 'Telefono', 'Cupos'],
    ['Grupo Auxiliar 1', 'Jorge Lopez / Luz Marina Lopez', '', '1'],
  ]);

  assert.equal(family.key, 'Grupo Auxiliar 1');
  assert.equal(family.label, 'Jorge Lopez y Luz Marina Lopez');
  assert.deepEqual(family.members, ['Jorge Lopez', 'Luz Marina Lopez']);
  assert.equal(family.cupos, 1);
});

test('auxiliary groups format three names and preserve single names', () => {
  const [multiple, single] = buildFamilies([
    ['Grupo', 'Nombres', 'Telefono', 'Cupos'],
    ['Grupo Auxiliar 9', 'Mileth Monroy / Sofia / Julian', '', '3'],
    ['Grupo Auxiliar 10', 'Yoiner', '', '1'],
  ]);

  assert.equal(multiple.label, 'Mileth Monroy, Sofia y Julian');
  assert.equal(single.label, 'Yoiner');
});

test('preserves ordinary labels and falls back when an auxiliary group has no names', () => {
  const [regular, empty] = buildFamilies([
    ['Grupo', 'Nombres', 'Telefono', 'Cupos'],
    ['Grupo 34 - Familia Rambal', 'Virginia Rambal', '', '1'],
    ['Grupo Auxiliar 2', '', '', '1'],
  ]);

  assert.equal(regular.label, 'Grupo 34 - Familia Rambal');
  assert.equal(empty.label, 'Grupo Auxiliar 2');
});

test('auxiliary group keys with appended names still display the members', () => {
  const [family] = buildFamilies([
    ['Grupo', 'Nombres', 'Telefono', 'Cupos'],
    ['Grupo Auxiliar 2 Silvia, Andres', 'Silvia / Andres', '', '2'],
  ]);

  assert.equal(family.key, 'Grupo Auxiliar 2 Silvia, Andres');
  assert.equal(family.label, 'Silvia y Andres');
  assert.equal(family.cupos, 2);
});
