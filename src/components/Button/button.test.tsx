/**
 * Button 组件单元测试
 * 
 * What（是什么）：
 *   使用 Jest + React Testing Library 测试 Button 组件的各种行为
 * 
 * Why（为什么需要测试）：
 *   - 确保组件功能正确（不同 props 渲染正确的 DOM）
 *   - 防止回归 Bug（修改代码后，测试能立即发现问题）
 *   - 文档作用（测试用例展示组件的用法）
 *   - 重构信心（有测试覆盖，敢于优化代码）
 * 
 * How（测试策略）：
 *   1. 测试默认行为（default props）
 *   2. 测试不同 props 组合（primary、lg、className）
 *   3. 测试特殊类型（link 类型渲染 a 标签）
 *   4. 测试禁用状态（disabled 时不触发 onClick）
 * 
 * 技术亮点（面试重点）：
 *   - React Testing Library：基于用户行为测试（不测试实现细节）
 *   - Jest Mock：jest.fn() 创建模拟函数
 *   - fireEvent：模拟用户交互（click）
 *   - 测试覆盖：正常路径 + 边界情况
 */

import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import Button, { ButtonProps } from './button'

/**
 * defaultProps - 默认测试 props
 * 
 * What：最基础的 props，只包含 onClick
 * Why：测试组件的默认行为（无 btnType、size 等）
 * 
 * jest.fn() 作用：
 * - 创建一个 Mock 函数（模拟函数）
 * - 可以断言：是否被调用、调用次数、调用参数
 * - 避免真实的业务逻辑执行
 */
const defaultProps = {
  onClick: jest.fn()  // Mock 函数，用于验证 onClick 是否被调用
}

/**
 * testProps - 测试自定义 props
 * 
 * What：包含 btnType、size、className 的 props
 * Why：测试组件接收不同 props 时的渲染结果
 */
const testProps: ButtonProps = {
  btnType: 'primary',   // 主要按钮类型
  size: 'lg',           // 大号尺寸
  className: 'klass'    // 自定义 class
}

/**
 * disabledProps - 测试禁用状态 props
 * 
 * What：disabled: true + onClick mock
 * Why：验证禁用按钮不会触发 onClick
 */
const disabledProps: ButtonProps = {
  disabled: true,       // 禁用状态
  onClick: jest.fn(),   // Mock 函数（应该不会被调用）
}

/**
 * describe 测试套件
 * 
 * What：Jest 的测试分组，将相关测试放在一起
 * Why：组织测试代码，输出更清晰的测试报告
 * 
 * 运行：npm test button.test.tsx
 */
describe('test Button component', () => {
  /**
   * it 或 test - 单个测试用例
   * 
   * What：测试默认按钮的渲染和行为
   * Why：确保组件的基础功能正常
   * 
   * 测试步骤：
   * 1. 渲染组件
   * 2. 查找元素
   * 3. 断言 DOM 结构
   * 4. 模拟用户操作
   * 5. 断言行为
   */
  it('should render the correct default button', () => {
    /**
     * render - React Testing Library 核心 API
     * 
     * What：渲染 React 组件到虚拟 DOM
     * How：内部使用 ReactDOM.render
     * 返回值：wrapper 对象，包含查询方法（getByText、queryByRole 等）
     */
    const wrapper = render(<Button {...defaultProps}>Nice</Button>)

    /**
     * getByText - 查询元素
     * 
     * What：通过文本内容查找元素
     * Why RTL 推荐这种方式？
     * - 基于用户视角：用户看到的是文字，不是 class 或 data-testid
     * - 避免测试实现细节：修改 class 不会破坏测试
     * 
     * as HTMLButtonElement：TypeScript 类型断言
     * - 告诉 TS：这个元素是 button，可以访问 disabled 等属性
     */
    const element = wrapper.getByText('Nice') as HTMLButtonElement

    /**
     * expect - Jest 断言
     * 
     * What：验证预期结果
     * How：expect(实际值).toBe某某(期望值)
     */

    // 1. 断言元素存在于 DOM 中
    expect(element).toBeInTheDocument()

    // 2. 断言标签类型是 BUTTON（不是 A）
    // Why 大写？DOM API 返回的 tagName 是大写
    expect(element.tagName).toEqual('BUTTON')

    // 3. 断言默认 class
    // toHaveClass：RTL 提供的 matcher，专门检查 class
    expect(element).toHaveClass('btn btn-default')

    // 4. 断言未禁用
    // toBeFalsy：false、0、''、null、undefined 都通过
    expect(element.disabled).toBeFalsy()

    /**
     * fireEvent.click - 模拟点击事件
     * 
     * What：触发元素的 click 事件
     * Why：测试用户交互行为
     * How：内部调用 element.dispatchEvent(new MouseEvent('click'))
     */
    fireEvent.click(element)

    /**
     * toHaveBeenCalled - Mock 函数断言
     * 
     * What：验证 Mock 函数是否被调用过
     * Why：确认事件处理函数执行了
     * 
     * 其他 Mock 断言：
     * - toHaveBeenCalledTimes(n)：调用次数
     * - toHaveBeenCalledWith(arg)：调用参数
     * - toHaveBeenLastCalledWith(arg)：最后一次调用参数
     */
    expect(defaultProps.onClick).toHaveBeenCalled()
  })

  /**
   * 测试：不同 props 渲染正确的组件
   * 
   * What：验证 btnType、size、className 能正确应用
   * Why：确保 props 传递和样式逻辑正确
   */
  it('should render the correct component based on different props', () => {
    const wrapper = render(<Button {...testProps}>Nice</Button>)
    const element = wrapper.getByText('Nice')

    expect(element).toBeInTheDocument()

    /**
     * 断言多个 class 同时存在
     * 
     * Why 写成一个字符串？
     * - toHaveClass 支持多个 class 的字符串
     * - 会检查所有 class 是否都存在（顺序无关）
     * 
     * 实际 className：'btn btn-primary btn-lg klass'
     */
    expect(element).toHaveClass('btn-primary btn-lg klass')
  })

  /**
   * 测试：link 类型渲染 a 标签
   * 
   * What：验证 btnType='link' + href 时渲染 <a> 而不是 <button>
   * Why：这是组件的核心逻辑分支
   * How：检查 element.tagName
   */
  it('should render a link when btnType equals link and href is provided', () => {
    const wrapper = render(<Button btnType='link' href="http://dummyurl">Link</Button>)
    const element = wrapper.getByText('Link')

    expect(element).toBeInTheDocument()

    /**
     * 断言渲染的是 a 标签（不是 button）
     * 
     * Why 这很重要？
     * - button.tsx 中有条件渲染逻辑
     * - if (btnType === 'link' && href) { return <a>... }
     * - 测试确保这个逻辑正确
     */
    expect(element.tagName).toEqual('A')

    expect(element).toHaveClass('btn btn-link')
  })

  /**
   * 测试：禁用按钮不触发 onClick（关键）
   * 
   * What：验证 disabled 状态下，点击不执行回调
   * Why：这是重要的边界情况（防止用户误操作）
   * How：fireEvent.click 后，expect(onClick).not.toHaveBeenCalled()
   */
  it('should render disabled button when disabled set to true', () => {
    const wrapper = render(<Button {...disabledProps}>Nice</Button>)
    const element = wrapper.getByText('Nice') as HTMLButtonElement

    expect(element).toBeInTheDocument()

    /**
     * 断言 disabled 属性为 true
     * 
     * toBeTruthy：true、非 0 数字、非空字符串 等都通过
     */
    expect(element.disabled).toBeTruthy()

    // 模拟点击
    fireEvent.click(element)

    /**
     * 断言 onClick 没有被调用（关键）
     * 
     * What：not.toHaveBeenCalled()
     * Why：disabled 按钮应该阻止 onClick 执行
     * How：浏览器原生行为（disabled button 不触发事件）
     * 
     * 如果这个测试失败，说明：
     * - 可能忘记传递 disabled 属性
     * - 可能事件监听在错误的层级（父元素）
     */
    expect(disabledProps.onClick).not.toHaveBeenCalled()
  })
})

/**
 * 测试覆盖度分析：
 * 
 * ✅ 已覆盖：
 * 1. 默认渲染（button 标签、默认 class）
 * 2. 不同 props（btnType、size、className）
 * 3. link 类型（a 标签渲染）
 * 4. 禁用状态（disabled 属性、onClick 不触发）
 * 
 * ❌ 未覆盖（可选）：
 * 1. hover 样式变化（需要 user-event 库）
 * 2. 无障碍属性（aria-label、role）
 * 3. 快照测试（toMatchSnapshot）
 * 4. 边界情况（children 为 null、多个 className）
 */

/**
 * 面试常见问题：
 * 
 * Q1：为什么用 React Testing Library 而不是 Enzyme？
 * A：
 * - RTL：基于用户行为测试（getByText、fireEvent），不测试实现细节
 * - Enzyme：基于组件内部测试（state、props），容易过度测试
 * - RTL 更贴近真实用户体验，测试更健壮
 * 
 * Q2：jest.fn() 是什么？
 * A：
 * - Mock 函数（模拟函数）
 * - 记录调用信息：次数、参数、返回值
 * - 避免执行真实逻辑（如 API 请求）
 * - 支持断言：toHaveBeenCalled、toHaveBeenCalledWith
 * 
 * Q3：为什么要测试 disabled 状态？
 * A：
 * - 边界情况（boundary case）
 * - 防止用户误操作（重复提交表单）
 * - 确保禁用逻辑正确（disabled 属性传递、onClick 不执行）
 * 
 * Q4：toBeInTheDocument 和 toBeTruthy 有什么区别？
 * A：
 * - toBeInTheDocument：元素在 DOM 中（RTL 提供）
 * - toBeTruthy：值为真（Jest 原生，null/undefined/false 都失败）
 * - toBeInTheDocument 更语义化，专门用于 DOM 测试
 * 
 * Q5：如何测试异步行为（如 API 请求）？
 * A：
 * - waitFor：等待异步更新（import { waitFor } from '@testing-library/react'）
 * - findBy*：自动等待元素出现（findByText、findByRole）
 * - act：包裹异步操作（确保状态更新完成）
 * 
 * 示例：
 * it('should load data on mount', async () => {
 *   render(<MyComponent />)
 *   const element = await screen.findByText('Loaded')
 *   expect(element).toBeInTheDocument()
 * })
 */