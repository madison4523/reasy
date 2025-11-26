/**
 * useDebounce - 防抖 Hook
 * 
 * What（是什么）：
 *   延迟更新值的自定义 Hook，只有在值停止变化一段时间后才真正更新
 * 
 * Why（为什么需要）：
 *   在某些场景下,用户的输入会频繁触发状态更新，导致性能问题：
 *   - AutoComplete 搜索：用户输入"北京"会触发 2 次搜索（"北"、"北京"）
 *   - 窗口 resize：拖动窗口会连续触发几十次事件
 *   - 滚动加载：滚动时会连续触发加载逻辑
 *   通过防抖，只在用户"停止操作"后执行，避免无意义的重复请求
 * 
 * How（怎么实现）：
 *   1. 用户每次输入时，清除上一次的定时器
 *   2. 设置新的定时器，delay 毫秒后更新 debouncedValue
 *   3. 如果 delay 期间又有新输入，重复步骤 1-2
 *   4. 只有停止输入超过 delay 时间，值才真正更新
 * 
 * 使用示例：
 * ```tsx
 * const AutoComplete = () => {
 *   const [inputValue, setInputValue] = useState('')
 *   const debouncedValue = useDebounce(inputValue, 500) // 延迟 500ms
 *   
 *   useEffect(() => {
 *     if (debouncedValue) {
 *       fetchSuggestions(debouncedValue) // 只在停止输入 500ms 后发送请求
 *     }
 *   }, [debouncedValue])
 *   
 *   return <input value={inputValue} onChange={e => setInputValue(e.target.value)} />
 * }
 * ```
 * 
 * 原理图解：
 * ```
 * 用户输入 "北京"：
 * 时间轴：0ms    100ms   200ms   300ms   800ms
 * 输入：   北     -       京      -       -
 * 定时器： [清除] [清除]  [清除]  [等待]  [触发]
 * 结果：   不更新  不更新  不更新  不更新  更新为"北京"
 * ```
 * 
 * @param value - 需要防抖的值（任意类型）
 * @param delay - 延迟时间（毫秒），默认 300ms
 * @returns 防抖后的值
 */
import { useState, useEffect } from 'react'

function useDebounce(value: any, delay = 300) {
  // 内部状态：存储延迟后的值
  const [debouncedValue, setDebouncedValue] = useState(value)

  // 每次 value 或 delay 变化时执行
  useEffect(() => {
    // 设置定时器：delay 毫秒后更新 debouncedValue
    const handler = window.setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    /**
     * 返回清理函数（cleanup）
     * 
     * Why 需要清理？
     * - 避免内存泄漏：组件卸载时清除定时器
     * - 实现防抖核心：value 变化时清除旧定时器，重新计时
     * 
     * How 执行时机？
     * 1. 组件卸载时
     * 2. value 或 delay 变化时（下次 useEffect 执行前）
     */
    return () => {
      clearTimeout(handler) // 清除定时器
    }
  }, [value, delay]) // 依赖数组：只在这两个值变化时重新执行

  return debouncedValue // 返回防抖后的值
}

export default useDebounce;