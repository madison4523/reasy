/**
 * useClickOutside - 点击外部触发回调 Hook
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
    const listener = (event: MouseEvent) => {
      if (!ref.current || ref.current.contains(event.target as HTMLElement)) {
        return
      }

      handler(event)
    }

    document.addEventListener('click', listener)
    /**
     * Why 必须清理？
     * - 避免内存泄漏：组件卸载后监听器仍在运行
     * - 避免重复绑定：每次 useEffect 执行都会绑定新监听器
     **/
    return () => {
      document.removeEventListener('click', listener)
    }
  }, [ref, handler])
}

export default useClickOutside