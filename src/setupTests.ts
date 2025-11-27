/**
 * Jest 测试环境配置
 * 
 * What（是什么）：
 *   配置 Jest 测试环境，加载额外的测试工具和断言方法
 * 
 * Why（为什么需要）：
 *   - Jest 默认的 matchers 有限（如 toBe、toEqual）
 *   - jest-dom 提供专门用于 DOM 测试的 matchers
 *   - 让测试更语义化、可读性更强
 * 
 * How（如何工作）：
 *   - Jest 会在运行测试前自动加载这个文件
 *   - import '@testing-library/jest-dom/extend-expect'：扩展 expect
 *   - 提供额外的 matchers（toBeInTheDocument、toHaveClass 等）
 * 
 * 提供的新 Matchers：
 *   - toBeInTheDocument()：元素在 DOM 中
 *   - toBeVisible()：元素可见
 *   - toBeDisabled()：元素禁用
 *   - toHaveClass()：元素有指定 class
 *   - toHaveAttribute()：元素有指定属性
 *   - toHaveTextContent()：元素有指定文本
 * 
 * 使用示例：
 * ```typescript
 * // 不用 jest-dom（不直观）
 * expect(element.classList.contains('active')).toBe(true)
 * 
 * // 用了 jest-dom（语义化）
 * expect(element).toHaveClass('active')
 * ```
 * 
 * 面试点：
 *   - Q：jest-dom 有什么用？
 *   - A：提供专门用于 DOM 测试的 matchers，让测试更语义化
 */

import '@testing-library/jest-dom/extend-expect';