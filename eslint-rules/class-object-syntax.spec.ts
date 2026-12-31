import { classObjectSyntax } from './class-object-syntax'
import { testRule } from './test-utils/test-rule'

testRule('class-object-syntax', classObjectSyntax, {
  vue: {
    allowed: [
      `<template><span class="grid place-items-center" :class="{ 'size-44 text-8xl': size === 'hero', 'size-16 text-3xl': size === 'row' }" /></template>`,
      `<template><span :class="[tileColorClass(game.id), { 'size-44': size === 'hero' }]" /></template>`,
      `<template><span :class="{ 'ring-2': isOpen && hasError }" /></template>`,
      `<template><span :class="{ [\`tile-\${color}\`]: isOpen }" /></template>`,
      `<template><span :class="\`size-44\`" /></template>`,
      `<template><span :class="size || 'size-16'" /></template>`,
      `<template><span :title="isOpen ? 'Close' : 'Open'" :aria-label="isOpen && 'Close'" :id="\`game-\${game.id}\`" /></template>`,
      `<template><span :class="tileClass(isOpen && hasError)" /></template>`,
      `<template><span :class="[tileClass(\`game-\${game.id}\`), tileClass(isOpen ? 'open' : 'closed')]" /></template>`,
      `<template><span :class="{ 'ring-2': isOpen ? hasError : isNew }" /></template>`,
      `<template><span :class="{ 'ring-2': selected === \`game-\${game.id}\` }" /></template>`,
    ],
    reported: [
      `<template><span :class="size === 'hero' ? 'size-44' : 'size-16'" /></template>`,
      `<template><span v-bind:class="[size === 'hero' ? 'size-44' : 'size-16']" /></template>`,
      `<template><span :class="isOpen && 'ring-2'" /></template>`,
      `<template><span :class="[tileColorClass(game.id), isOpen && 'ring-2']" /></template>`,
      `<template><span :class="\`size-\${size}\`" /></template>`,
      `<template><span :class="[isOpen && 'ring-2'].join(' ')" /></template>`,
      `<template><span :class="['p-2'].concat(isOpen ? 'ring-2' : 'ring-0')" /></template>`,
      `<template><span :class="names.map(name => name.isOpen && 'ring-2')" /></template>`,
      `<template><span :class="{ [isOpen ? 'ring-2' : 'ring-0']: true }" /></template>`,
      `<template><span :class="isOpen && tileClass(game.id)" /></template>`,
      `<template><span :class="[\`size-\${size}\`, { 'ring-2': isOpen }]" /></template>`,
    ],
  },
})
