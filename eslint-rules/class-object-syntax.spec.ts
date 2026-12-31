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
    ],
    reported: [
      `<template><span :class="size === 'hero' ? 'size-44' : 'size-16'" /></template>`,
      `<template><span v-bind:class="[size === 'hero' ? 'size-44' : 'size-16']" /></template>`,
      `<template><span :class="isOpen && 'ring-2'" /></template>`,
      `<template><span :class="[tileColorClass(game.id), isOpen && 'ring-2']" /></template>`,
      `<template><span :class="\`size-\${size}\`" /></template>`,
    ],
  },
})
