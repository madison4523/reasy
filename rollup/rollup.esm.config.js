/**
 * Rollup ESM 打包配置
 * 
 * What（是什么）：
 *   配置 Rollup 打包 ES Module（ESM）格式的组件库
 * 
 * Why（为什么需要 ESM）：
 *   - 现代打包工具（Webpack、Vite）默认使用 ESM
 *   - 支持 Tree-shaking（自动删除未使用代码）
 *   - 静态分析更容易，性能更好
 *   - 浏览器原生支持（`<script type="module">`）
 * 
 * How（核心配置）：
 *   1. 继承基础配置（rollup.config.js）
 *   2. 设置 output.format = 'es'
 *   3. excludeDependenciesFromBundle 排除依赖
 * 
 * 技术要点（面试重点）：
 *   - ESM vs CommonJS 区别
 *   - external 依赖处理（peerDependencies）
 *   - Tree-shaking 原理
 */

import basicConfig from './rollup.config'
import excludeDependenciesFromBundle from "rollup-plugin-exclude-dependencies-from-bundle"

/**
 * ESM 配置对象
 * 
 * 结构：
 * - ...basicConfig：继承基础配置（input、plugins 等）
 * - output：输出配置（覆盖基础配置）
 * - plugins：插件列表（追加新插件）
 */
const config = {
  /**
   * 继承基础配置
   * 
   * What：展开 basicConfig 的所有属性
   * 包含：
   * - input: 'src/index.tsx'
   * - plugins: [nodeResolve, commonjs, typescript, sass, ...]
   */
  ...basicConfig,

  /**
   * 输出配置（关键）
   * 
   * Why 是数组？
   * - 支持多种输出格式（虽然这里只有一个）
   * - 与 rollup.umd.config.js 保持一致的结构
   */
  output: [
    {
      /**
       * 输出文件路径
       * 
       * What：打包后的 ES Module 文件
       * 位置：dist/index.es.js
       * 
       * Why 叫 .es.js？
       * - 避免与 .js 混淆
       * - 明确标识 ES Module 格式
       */
      file: 'dist/index.es.js',

      /**
       * 输出格式
       * 
       * What：'es' 表示 ES Module
       * 特点：
       * - 使用 import/export 语法
       * - 支持 Tree-shaking
       * - 静态结构，编译时分析
       * 
       * 其他格式：
       * - 'cjs'（CommonJS）：require/module.exports
       * - 'umd'（Universal）：浏览器 + Node.js
       * - 'iife'：立即执行函数
       */
      format: 'es'
    }
  ],

  /**
   * 插件列表（追加）
   * 
   * Why 用展开运算符？
   * - ...basicConfig.plugins：保留基础插件
   * - excludeDependenciesFromBundle()：追加新插件
   */
  plugins: [
    ...basicConfig.plugins,  // 基础插件（typescript、sass 等）

    /**
     * excludeDependenciesFromBundle 插件（关键）
     * 
     * What：排除 package.json 中的 dependencies 和 peerDependencies
     * Why：
     * - 组件库不应该打包 React、axios 等依赖
     * - 用户项目会自己安装这些依赖
     * - 避免重复打包，减小体积
     * 
     * How：
     * - 读取 package.json 的 dependencies 和 peerDependencies
     * - 标记为 external（外部依赖）
     * - Rollup 不会打包这些模块
     * 
     * 示例：
     * 用户项目：
     * npm install vikingship react react-dom
     * 
     * vikingship 的代码：
     * import React from 'react'  // 不打包 React
     * import { Button } from './Button'  // 打包 Button
     * 
     * 最终产物：
     * 只包含组件代码，不包含 React 等依赖
     */
    excludeDependenciesFromBundle(),
  ]
}

/**
 * 导出配置
 * 
 * How 使用：
 * npm run build-es
 * → rollup --config rollup/rollup.esm.config.js
 * → 读取此配置文件
 * → 打包生成 dist/index.es.js
 */
export default config

/**
 * 打包后的文件示例：
 * 
 * ```javascript
 * // dist/index.es.js
 * import React from 'react';  // external，不打包
 * import classNames from 'classnames';  // external，不打包
 * 
 * // Button 组件代码（会打包）
 * const Button = (props) => {
 *   // ...
 * };
 * 
 * export { Button };
 * ```
 * 
 * 用户使用：
 * 
 * ```javascript
 * // 用户项目
 * import { Button } from 'vikingship'
 * // Webpack/Vite 会：
 * // 1. 加载 vikingship/dist/index.es.js
 * // 2. 解析 import React from 'react'（从用户项目的 node_modules）
 * // 3. 只打包用户实际用到的组件（Tree-shaking）
 * ```
 * 
 * 面试常见问题：
 * 
 * Q1：ESM 和 CommonJS 有什么区别？
 * A：
 * - ESM：import/export，静态结构，支持 Tree-shaking，编译时确定依赖
 * - CommonJS：require/module.exports，动态结构，运行时确定依赖，不支持 Tree-shaking
 * 
 * Q2：为什么要 external React？
 * A：
 * - 避免重复打包（用户项目已有 React）
 * - 减小组件库体积
 * - 避免多个 React 实例冲突
 * 
 * Q3：Tree-shaking 的原理？
 * A：
 * - ESM 静态结构，打包工具可以分析哪些模块被使用
 * - 未使用的模块不打包到最终产物
 * - 例如：只用 Button，Upload 代码不会打包
 * 
 * Q4：为什么需要 .es.js 和 .umd.js 两个文件？
 * A：
 * - .es.js：给现代打包工具用（Webpack、Vite），支持 Tree-shaking
 * - .umd.js：给浏览器用（<script> 标签），不需要打包工具
 * 
 * Q5：package.json 中 module 字段的作用？
 * A：
 * - module: "dist/index.es.js"
 * - 打包工具优先使用 module 字段（ESM）
 * - 不支持的工具降级到 main 字段（CommonJS）
 */