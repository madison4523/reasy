/**
 * VikingShip 组件库主入口文件
 * 
 * What（是什么）：
 *   组件库的唯一导出入口，汇总所有组件供外部使用
 * 
 * Why（为什么这样设计）：
 *   1. 统一导出：用户只需 import { Button } from 'vikingship'，无需关心内部路径
 *   2. Tree-shaking：现代打包工具（Webpack/Rollup）可按需打包
 *   3. 图标初始化：一次性加载 FontAwesome 所有图标，组件内可直接使用
 * 
 * How（怎么使用）：
 * ```javascript
 * // 1. 引入样式（必须！）
 * import 'vikingship/dist/index.css'
 * 
 * // 2. 按需引入组件
 * import { Button, Form, Upload } from 'vikingship'
 * 
 * // 3. 使用组件
 * <Button btnType="primary">点击</Button>
 * ```
 */

// === FontAwesome 图标库初始化 ===
import { library } from '@fortawesome/fontawesome-svg-core' // 图标库核心
import { fas } from '@fortawesome/free-solid-svg-icons' // 所有实心图标
import './styles/index.scss' // 全局样式（包含所有组件样式）

// 将所有实心图标添加到图标库
// Why？Icon 组件内部通过 icon="arrow-down" 字符串引用，需提前注册
library.add(fas)

// === 导出所有组件 ===
// Why 使用 export { default as XX }？
// - 各组件导出方式可能不同（有的 export default，有的 export const）
// - 统一成命名导出，用户使用更方便

export { default as Button } from './components/Button'  // 按钮组件
export { default as Menu } from './components/Menu'  // 菜单组件
export { default as AutoComplete } from './components/AutoComplete'  // 自动补全组件
export { default as Icon } from './components/Icon'  // 图标组件
export { default as Input } from './components/Input'  // 输入框组件
export { default as Progress } from './components/Progress'  // 进度条组件
export { default as Transition } from './components/Transition'  // 动画过渡组件
export { default as Upload } from './components/Upload'  // 文件上传组件
export { default as Tabs } from './components/Tabs'  // 标签页组件
export { default as Alert } from './components/Alert'  // 警告提示组件
export { default as Select } from './components/Select'  // 选择器组件
export { default as Form } from './components/Form'  // 表单组件

/**
 * 导出说明：
 * 
 * 1. Tree-shaking 支持
 *    用户 import { Button } from 'vikingship' 时，
 *    Webpack/Rollup 会自动删除未使用的组件代码（如 Upload、Form 等）
 * 
 * 2. 类型支持
 *    打包时会生成 index.d.ts，用户获得完整的 TypeScript 类型提示
 * 
 * 3. 样式单独引入
 *    CSS 不能 tree-shake，用户必须手动引入 dist/index.css
 *    Why？package.json 中 sideEffects: ["dist/index.css"] 标记 CSS 有副作用
 */