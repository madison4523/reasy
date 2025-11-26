/**
 * useClickOutside - 点击外部触发回调 Hook
 * 
 * What（是什么）：
 *   检测用户点击元素外部区域的自定义 Hook，常用于关闭下拉框、弹窗、菜单等
 * 
 * Why（为什么需要）：
 *   提升用户体验的常见交互模式：
 *   - Select 下拉框：点击外部自动收起
 *   - Dropdown 菜单：点击外部自动关闭
 *   - Modal 对话框：点击遮罩层关闭
 *   - AutoComplete 建议列表：点击外部收起
 *   用户期望：点击组件外任意位置都能关闭浮层，无需额外的"关闭按钮"
 * 
 * How（怎么实现）：
 *   1. 监听全局 document 的 click 事件
 *   2. 点击发生时，检查点击位置是否在 ref 元素内部
 *   3. 如果在外部，执行传入的 handler 回调（通常是关闭操作）
 *   4. 组件卸载时移除事件监听，避免内存泄漏
 * 
 * 使用示例：
 * ```tsx
 * const Select = () => {
 *   const [isOpen, setIsOpen] = useState(false)
 *   const containerRef = useRef<HTMLDivElement>(null)
 *   
 *   // 点击外部时关闭下拉框
 *   useClickOutside(containerRef, () => {
 *     setIsOpen(false)
 *   })
 *   
 *   return (
 *     <div ref={containerRef}>
 *       <button onClick={() => setIsOpen(!isOpen)}>选择</button>
 *       {isOpen && <ul className="dropdown">...</ul>}
 *     </div>
 *   )
 * }
 * ```
 * 
 * 原理图解：
 * ```
 * 页面结构：
 * ┌─────────────────────────────────┐
 * │ document (监听所有点击)          │
 * │  ┌───────────────────────────┐  │
 * │  │ ref 元素 (Select组件)      │  │
 * │  │  ┌─────────────────────┐  │  │
 * │  │  │ 下拉列表             │  │  │
 * │  │  └─────────────────────┘  │  │
 * │  └───────────────────────────┘  │
 * │  ← 点击这里会触发 handler        │
 * └─────────────────────────────────┘
 * 
 * 判断逻辑：
 * - ref.current.contains(event.target) 为 true → 点击在内部，不处理
 * - ref.current.contains(event.target) 为 false → 点击在外部，执行 handler
 * ```
 * 
 * @param ref - React ref 对象，指向需要监听的 DOM 元素
 * @param handler - 点击外部时执行的回调函数
 */
import { RefObject, useEffect } from "react";

function useClickOutside(ref: RefObject<HTMLElement>, handler: Function) {
  useEffect(() => {
    /**
     * 点击事件监听器
     * 
     * @param event - 鼠标点击事件对象（包含点击位置信息）
     */
    const listener = (event: MouseEvent) => {
      /**
       * 判断是否应该忽略这次点击
       * 
       * 情况1：ref.current 不存在（组件还未挂载或已卸载）
       * 情况2：点击位置在 ref 元素内部
       * 
       * Why 使用 contains？
       * - Node.contains(node) 判断 node 是否是 Node 的后代节点
       * - 即使点击子元素（如下拉列表的某一项），也算在内部
       */
      if (!ref.current || ref.current.contains(event.target as HTMLElement)) {
        return // 忽略内部点击
      }

      // 走到这里说明点击在外部，执行回调（通常是关闭操作）
      handler(event)
    }

    /**
     * 添加全局点击监听
     * 
     * Why 监听 document？
     * - 需要捕获页面任意位置的点击
     * - 监听 ref 元素本身无法触发"外部"点击
     */
    document.addEventListener('click', listener)

    /**
     * 返回清理函数
     * 
     * Why 必须清理？
     * - 避免内存泄漏：组件卸载后监听器仍在运行
     * - 避免重复绑定：每次 useEffect 执行都会绑定新监听器
     * 
     * How 执行时机？
     * 1. 组件卸载时
     * 2. ref 或 handler 变化时（下次 useEffect 执行前）
     */
    return () => {
      document.removeEventListener('click', listener)
    }
  }, [ref, handler]) // 依赖数组：ref 或 handler 变化时重新绑定
}

export default useClickOutside