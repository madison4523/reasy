/**
 * Rollup 打包配置文件 - 组件库打包核心配置
 * 
 * What: 配置 Rollup 如何将 TypeScript + Sass 源码打包成可发布的 JS/CSS
 * Why: Rollup 相比 Webpack 更适合库项目（体积小、Tree-shaking 好）
 * How: 通过插件处理 TS编译、样式编译、依赖解析等
 */

// === 导入 Rollup 插件 ===
import typescript from 'rollup-plugin-typescript2'  // 编译 TypeScript
import { nodeResolve } from '@rollup/plugin-node-resolve'  // 解析 node_modules 依赖
import commonjs from '@rollup/plugin-commonjs'  // 转换 CommonJS 模块为 ES6
import json from '@rollup/plugin-json'  // 支持导入 JSON 文件
import sass from 'rollup-plugin-sass'  // 编译 Sass 为 CSS

/**
 * TypeScript 编译配置覆盖
 * 
 * What: 覆盖 tsconfig.json 的部分配置
 * Why: 
 *  - declaration: true  生成 .d.ts 类型文件，用户安装后获得 TS 智能提示
 *  - exclude 排除测试和文档文件，减小打包体积（测试代码不应该出现在 npm 包中）
 */
const overrides = {
  compilerOptions: {
    declaration: true  // 生成 TypeScript 类型声明文件 (.d.ts)
  },
  // 排除不需要打包的文件（测试、文档、测试配置）
  exclude: [
    "src/**/*.test.tsx",      // 单元测试文件
    "src/**/*.stories.tsx",   // Storybook 文档
    "src/**/*.stories.mdx",   // Storybook MDX 文档
    "src/setupTests.ts"       // Jest 测试配置
  ]
}

/**
 * Rollup 打包配置对象
 */
const config = {
  // 入口文件：从这里开始查找所有依赖
  input: 'src/index.tsx',

  /**
   * 插件列表（执行顺序很重要！）
   * 
   * Why 需要这些插件？
   * 1. nodeResolve: 让 Rollup 能找到 node_modules 的第三方库（如 classnames）
   * 2. commonjs: 很多 npm 包是 CommonJS 格式（require/module.exports），需转成 ES6
   * 3. json: 支持 import pkg from './package.json'
   * 4. typescript: 编译 .tsx/.ts 文件为 JS，同时生成类型文件
   * 5. sass: 编译所有 .scss 文件为单个 CSS 文件
   */
  plugins: [
    nodeResolve(),  // 解析 node_modules 依赖（如 classnames、react-transition-group）
    commonjs(),     // 将 CommonJS 转为 ESM（如某些老旧库）
    json(),         // 支持导入 JSON 文件

    // TypeScript 编译器
    // tsconfigOverride: 覆盖默认配置，生成类型文件并排除测试代码
    typescript({ tsconfigOverride: overrides }),

    // Sass 编译器
    // output: 将所有组件样式合并到一个 CSS 文件（用户只需引入一个 CSS）
    sass({ output: 'dist/index.css' })
  ],
}

/**
 * 导出配置
 * 
 * How 使用：
 *  - ESM 打包：rollup --config rollup.esm.config.js（会导入这个配置）
 *  - UMD 打包：rollup --config rollup.umd.config.js（也会导入这个基础配置）
 */
export default config

