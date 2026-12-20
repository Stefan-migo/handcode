import {cp, rm, access} from 'node:fs/promises';

const source = 'proyectos-src';
const target = 'dist/proyectos';
await access(source);
await rm(target, {recursive: true, force: true});
await cp(source, target, {recursive: true});
console.log('Built HandCode project stories.');
