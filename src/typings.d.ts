/**
 * TypeScript 全局类型声明文件
 * 
 * What（是什么）：
 *   声明非 TypeScript 文件的模块类型，让 TS 可以导入这些文件
 * 
 * Why（为什么需要）：
 *   - TypeScript 默认只认识 .ts/.tsx 文件
 *   - 导入 .mdx 等文件时会报错："Cannot find module"
 *   - 通过 declare module 告诉 TS 这些文件的类型
 * 
 * How（如何工作）：
 *   - declare module "*.mdx"：声明所有 .mdx 文件的类型
 *   - const value: string：默认导出是 string 类型
 *   - 这样就可以 import content from './doc.mdx'
 * 
 * 使用场景：
 *   - Storybook 的 .stories.mdx 文档文件
 *   - 其他非标准文件格式（.svg、.json 等）
 * 
 * 面试点：
 *   - Q：什么是 declare module？
 *   - A：TypeScript 的模块声明，告诉 TS 某个模块的类型
 *   - 用于第三方库没有类型定义或自定义文件格式
 */

/**
 * MDX 文件类型声明
 * 
 * What：声明 .mdx 文件的模块类型
 * Why：Storybook 使用 MDX 格式编写文档，需要类型支持
 * 
 * 示例：
 * import Button Story from './button.stories.mdx'
 * // TypeScript 知道 ButtonStory 是 string 类型
 */
declare module "*.mdx" {
  const value: string;  // 默认导出是字符串
  export default value;
}
