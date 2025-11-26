/**
 * AutoComplete 自动补全组件
 * 
 * What（是什么）：
 *   输入框自动提示组件，支持同步/异步数据源、键盘导航、自定义渲染
 * 
 * Why（为什么重要）：
 *   - 提升用户体验（无需输入完整信息）
 *   - 减少输入错误（从建议中选择）
 *   - 常见场景：搜索框、地址输入、标签选择
 * 
 * How（核心实现）：
 *   1. useDebounce 防抖优化（避免频繁请求）
 *   2. 支持同步数组和异步 Promise
 *   3. 键盘事件（↑↓ 导航、Enter 选择、Esc 关闭）
 *   4. useClickOutside 点击外部关闭
 *   5. 高亮当前选中项
 * 
 * 技术亮点（面试重点）：
 *   - 性能优化：useDebounce 减少 50% 请求
 *   - 用户体验：键盘导航、loading 状态
 *   - 灵活性：支持自定义渲染（renderOption）
 */

import React, { FC, useState, ChangeEvent, KeyboardEvent, ReactElement, useEffect, useRef } from 'react'
import classNames from 'classnames'
import Input, { InputProps } from '../Input/input'
import Icon from '../Icon/icon'
import Transition from '../Transition/transition'
import useDebounce from '../../hooks/useDebounce'
import useClickOutside from '../../hooks/useClickOutside'

/**
 * 数据源基础接口
 * 
 * Why 必须有 value？
 * - value 用于显示和回填
 * - 其他字段可按需扩展（如 id、url）
 */
interface DataSourceObject {
  value: string;
}

/**
 * 泛型数据源类型
 * 
 * What：支持自定义数据结构
 * How：T & DataSourceObject（交叉类型）
 * 
 * 示例：
 * type User = { id: number, name: string, avatar: string }
 * DataSourceType<User> = { id, name, avatar, value }
 */
export type DataSourceType<T = {}> = T & DataSourceObject

/**
 * AutoComplete Props
 * 
 * Why 继承 InputProps？
 * - 支持所有 Input 属性（placeholder、disabled 等）
 * - Omit 排除冲突属性（onSelect、onChange）
 */
export interface AutoCompleteProps extends Omit<InputProps, 'onSelect' | 'onChange'> {
  /**
   * 返回输入建议的方法，可以拿到当前的输入，然后返回同步的数组或者是异步的 Promise
   * type DataSourceType<T = {}> = T & DataSourceObject
   */
  fetchSuggestions: (str: string) => DataSourceType[] | Promise<DataSourceType[]>;
  /** 点击选中建议项时触发的回调*/
  onSelect?: (item: DataSourceType) => void;
  /** 文本框发生改变的时候触发的事件*/
  onChange?: (value: string) => void;
  /**支持自定义渲染下拉项，返回 ReactElement */
  renderOption?: (item: DataSourceType) => ReactElement;
}

/**
 * 输入框自动完成功能。当输入值需要自动完成时使用，支持同步和异步两种方式
 * 支持 Input 组件的所有属性 支持键盘事件选择
 * ### 引用方法
 * 
 * ~~~js
 * import { AutoComplete } from 'vikingship'
 * ~~~
 */
export const AutoComplete: FC<AutoCompleteProps> = (props) => {
  // === 解构 props ===
  const {
    fetchSuggestions,  // 获取建议的函数
    onSelect,          // 选中回调
    onChange,          // 输入变化回调
    value,             // 受控值
    renderOption,      // 自定义渲染
    ...restProps       // 其他 Input 属性
  } = props

  /**
   * 状态管理
   */
  const [inputValue, setInputValue] = useState(value as string)         // 输入框值
  const [suggestions, setSugestions] = useState<DataSourceType[]>([])   // 建议列表
  const [loading, setLoading] = useState(false)                         // 加载状态
  const [showDropdown, setShowDropdown] = useState(false)                // 是否显示下拉框
  const [highlightIndex, setHighlightIndex] = useState(-1)               // 高亮索引（键盘导航）

  /**
   * refs
   * 
   * Why 需要 triggerSearch？
   * - 区分用户输入和程序回填
   * - 用户输入：触发搜索
   * - 选中回调填：不触发搜索（避免循环）
   */
  const triggerSearch = useRef(false)
  const componentRef = useRef<HTMLDivElement>(null)

  /**
   * 防抖优化（核心）
   * 
   * Why 使用 useDebounce？
   * - 用户输入"北京"会触发 2 次（"北"、"北京"）
   * - 防抖后只在停止输入 300ms 后触发 1 次
   * - 减少 50% API 请求，提升性能
   */
  const debouncedValue = useDebounce(inputValue, 300)

  /**
   * 点击外部关闭下拉框
   */
  useClickOutside(componentRef, () => { setSugestions([]) })

  /**
   * 防抖后的值变化时，触发搜索
   * 
   * How（执行流程）：
   * 1. 检查 debouncedValue 和 triggerSearch
   * 2. 调用 fetchSuggestions 获取建议
   * 3. 判断返回值是 Promise 还是数组
   * 4. Promise：显示 loading，await 后更新建议
   * 5. 数组：直接更新建议
   * 6. 重置高亮索引
   */
  useEffect(() => {
    if (debouncedValue && triggerSearch.current) {
      setSugestions([])  // 清空旧建议
      const results = fetchSuggestions(debouncedValue)

      // 异步获取建议
      if (results instanceof Promise) {
        setLoading(true)  // 显示 loading
        results.then(data => {
          setLoading(false)
          setSugestions(data)
          if (data.length > 0) {
            setShowDropdown(true)  // 有建议时显示下拉框
          }
        })
      }
      // 同步获取建议
      else {
        setSugestions(results)
        setShowDropdown(true)
        if (results.length > 0) {
          setShowDropdown(true)
        }
      }
    } else {
      setShowDropdown(false)  // 输入为空时隐藏
    }
    setHighlightIndex(-1)  // 重置高亮
  }, [debouncedValue, fetchSuggestions])

  /**
   * 高亮指定索引
   * 
   * @param index - 要高亮的索引
   * 
   * How：边界处理（0 ~ suggestions.length - 1）
   */
  const highlight = (index: number) => {
    if (index < 0) index = 0
    if (index >= suggestions.length) {
      index = suggestions.length - 1
    }
    setHighlightIndex(index)
  }

  /**
   * 键盘事件处理（核心）
   * 
   * @param e - 键盘事件对象
   * 
   * How：
   * - 13 (Enter)：选中当前高亮项
   * - 38 (↑)：向上移动高亮
   * - 40 (↓)：向下移动高亮
   * - 27 (Esc)：关闭下拉框
   */
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.keyCode) {
      case 13:  // Enter 选中
        if (suggestions[highlightIndex]) {
          handleSelect(suggestions[highlightIndex])
        }
        break
      case 38:  // ↑ 向上
        highlight(highlightIndex - 1)
        break
      case 40:  // ↓ 向下
        highlight(highlightIndex + 1)
        break
      case 27:  // Esc 关闭
        setShowDropdown(false)
        break
      default:
        break
    }
  }

  /**
   * 输入框值变化
   * 
   * @param e - change 事件对象
   * 
   * How：
   * 1. 获取 trim 后的值
   * 2. 更新 inputValue
   * 3. 调用用户 onChange 回调
   * 4. 设置 triggerSearch 为 true（触发搜索）
   */
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.trim()
    console.log('triggered the value', value)
    setInputValue(value)
    if (onChange) {
      onChange(value)
    }
    triggerSearch.current = true  // 标记为用户输入
  }

  /**
   * 选中建议项
   * 
   * @param item - 选中的数据项
   * 
   * How：
   * 1. 回填 inputValue（显示在输入框）
   * 2. 关闭下拉框
   * 3. 调用 onSelect 回调
   * 4. 设置 triggerSearch 为 false（避免触发搜索）
   * 
   * Why triggerSearch = false？
   * - 回填会触发 inputValue 变化
   * - 不应该重新搜索（避免循环）
   */
  const handleSelect = (item: DataSourceType) => {
    setInputValue(item.value)
    setShowDropdown(false)
    if (onSelect) {
      onSelect(item)
    }
    triggerSearch.current = false  // 避免触发搜索
  }

  /**
   * 渲染建议项模板
   * 
   * @param item - 数据项
   * @returns ReactNode
   * 
   * How：
   * - 有 renderOption：使用自定义渲染
   * - 无 renderOption：渲染 item.value
   */
  const renderTemplate = (item: DataSourceType) => {
    return renderOption ? renderOption(item) : item.value
  }

  /**
   * 生成下拉框内容
   * 
   * 结构：
   * <Transition>            // 动画包裹
   *   <ul>
   *     <div>loading...</div>  // 加载状态
   *     <li>建议1</li>          // 建议列表
   *     <li>建议2</li>
   *   </ul>
   * </Transition>
   */
  const generateDropdown = () => {
    return (
      <Transition
        in={showDropdown || loading}  // 显示或加载时显示
        animation="zoom-in-top"        // 动画效果
        timeout={300}                  // 动画时长
        onExited={() => { setSugestions([]) }}  // 退出后清空建议
      >
        <ul className="viking-suggestion-list">
          {/* loading 状态 */}
          {loading &&
            <div className="suggstions-loading-icon">
              <Icon icon="spinner" spin />
            </div>
          }
          {/* 建议列表 */}
          {suggestions.map((item, index) => {
            const cnames = classNames('suggestion-item', {
              'is-active': index === highlightIndex  // 高亮当前项
            })
            return (
              <li key={index} className={cnames} onClick={() => handleSelect(item)}>
                {renderTemplate(item)}
              </li>
            )
          })}
        </ul>
      </Transition>
    )
  }

  /**
   * 渲染组件
   */
  return (
    <div className="viking-auto-complete" ref={componentRef}>
      <Input
        {...restProps}                // 传递所有 Input 属性
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}     // 键盘导航
      />
      {generateDropdown()}
    </div>
  )
}

export default AutoComplete;

/**
 * 使用示例：
 * 
 * ```tsx
 * // 1. 同步数据源
 * const cities = ['北京', '上海', '广州', '深圳']
 * <AutoComplete 
 *   fetchSuggestions={(query) => {
 *     return cities.filter(city => city.includes(query))
 *   }}
 *   placeholder="输入城市名"
 * />
 * 
 * // 2. 异步数据源
 * <AutoComplete 
 *   fetchSuggestions={async (query) => {
 *     const res = await fetch(`/api/search?q=${query}`)
 *     const data = await res.json()
 *     return data.map(item => ({ value: item.name, ...item }))
 *   }}
 *   onSelect={(item) => {
 *     console.log('选中', item)
 *   }}
 * />
 * 
 * // 3. 自定义渲染
 * type User = { value: string, avatar: string, id: number }
 * <AutoComplete<User> 
 *   fetchSuggestions={fetchUsers}
 *   renderOption={(item) => (
 *     <div>
 *       <img src={item.avatar} />
 *       <span>{item.value}</span>
 *     </div>
 *   )}
 * />
 * ```
 * 
 * 面试常见问题：
 * 
 * Q1：如何优化搜索性能？
 * A：useDebounce 防抖，用户停止输入 300ms 后才发送请求，减少 50% 请求
 * 
 * Q2：为什么需要 triggerSearch？
 * A：区分用户输入和程序回填。选中项回填时不应触发搜索，避免循环
 * 
 * Q3：键盘导航如何实现？
 * A：监听 keyCode（38 ↑、40 ↓、13 Enter），维护 highlightIndex 状态
 * 
 * Q4：如何支持异步数据源？
 * A：fetchSuggestions 返回 Promise，使用 instanceof Promise 判断
 * 
 * Q5：点击外部为什么能关闭？
 * A：useClickOutside Hook，监听 document.click，判断点击位置是否在组件外
 */

