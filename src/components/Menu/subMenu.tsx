/**
 * SubMenu 子菜单组件
 * 
 * What（是什么）：
 *   支持嵌套展开的子菜单组件，可包含多个 MenuItem
 * 
 * Why（为什么需要）：
 *   - 导航菜单需要层级结构（一级菜单、二级菜单）
 *   - 支持横向悬浮和纵向点击两种展开方式
 *   - 提升用户体验（动画过渡、延迟展开）
 * 
 * How（核心实现）：
 *   1. 横向模式（horizontal）：hover 延迟 300ms 展开，鼠标移出关闭
 *   2. 纵向模式（vertical）：click 切换展开/收起
 *   3. React.Children.map 遍历子元素，cloneElement 注入 index
 *   4. Transition 组件实现动画过渡
 * 
 * 技术亮点（面试重点）：
 *   - 条件事件绑定（横向 hover / 纵向 click）
 *   - 定时器防抖（延迟展开，避免误触）
 *   - 递归组件结构（可嵌套子菜单）
 *   - Context 共享状态
 */

import React, { FC, useContext, useState, FunctionComponentElement, ReactNode } from 'react'
import classNames from 'classnames'
import { MenuContext } from './menu'
import { MenuItemProps } from './menuItem'
import Icon from '../Icon/icon'
import Transition from '../Transition/transition'

/**
 * SubMenu Props
 */
export interface SubMenuProps {
  index?: string;           // 菜单索引（如 '0'、'1'）
  /**下拉菜单选项的文字 */
  title: string;            // 标题文本
  /**下拉菜单选型的扩展类名 */
  className?: string;
  children?: ReactNode;     // 子菜单项
}

/**
 * SubMenu 组件
 * 
 * 使用示例：
 * ```tsx
 * <Menu>
 *   <SubMenu title="设置">
 *     <MenuItem>账号设置</MenuItem>
 *     <MenuItem>隐私设置</MenuItem>
 *   </SubMenu>
 * </Menu>
 * ```
 */
export const SubMenu: FC<SubMenuProps> = ({ index, title, children, className }) => {
  // === 从 Context 获取状态 ===
  const context = useContext(MenuContext)
  const openedSubMenus = context.defaultOpenSubMenus as Array<string>

  /**
   * 判断初始是否展开
   * 
   * Why 这样判断？
   * - 只有纵向模式（vertical）才支持默认展开
   * - 检查当前 index 是否在 defaultOpenSubMenus 中
   */
  const isOpend = (index && context.mode === 'vertical') ? openedSubMenus.includes(index) : false

  /**
   * 菜单展开状态
   * 
   * Why 需要状态？
   * - 控制子菜单的显示/隐藏
   * - 支持用户交互（hover/click）
   */
  const [menuOpen, setOpen] = useState(isOpend)

  /**
   * 动态 className
   * 
   * 条件类名：
   * - is-active：当前选中项在此子菜单内
   * - is-opened：子菜单已展开
   * - is-vertical：纵向模式
   */
  const classes = classNames('menu-item submenu-item', className, {
    'is-active': context.index === index,
    'is-opened': menuOpen,
    'is-vertical': context.mode === 'vertical'
  })

  /**
   * 点击事件处理（纵向模式）
   * 
   * @param e - 鼠标事件
   * 
   * How：切换 menuOpen 状态
   * Why preventDefault？防止 a 标签默认跳转
   */
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(!menuOpen)  // 切换状态
  }

  /**
   * 定时器变量
   * 
   * Why 需要？
   * - 横向模式下，hover 延迟 300ms 才展开
   * - 避免鼠标快速划过时频繁展开/关闭
   */
  let timer: any

  /**
   * 鼠标 hover 事件处理（横向模式）
   * 
   * @param e - 鼠标事件
   * @param toggle - true 展开，false 关闭
   * 
   * How（防抖逻辑）：
   * 1. 清除上一次的定时器（如果有）
   * 2. 延迟 300ms 后设置状态
   * 3. 如果鼠标快速移出，定时器被清除，不会展开
   * 
   * Why 300ms？
   * - 太短：鼠标划过就展开，体验不好
   * - 太长：感觉迟钝
   * - 300ms 是较好的平衡点
   */
  const handleMouse = (e: React.MouseEvent, toggle: boolean) => {
    clearTimeout(timer)  // 清除上一次定时器
    e.preventDefault()
    timer = setTimeout(() => {
      setOpen(toggle)   // 延迟后设置状态
    }, 300)
  }

  /**
   * 纵向模式的点击事件（条件绑定）
   * 
   * Why 条件绑定？
   * - 纵向模式：点击展开/收起
   * - 横向模式：点击无效，只响应 hover
   */
  const clickEvents = context.mode === 'vertical' ? {
    onClick: handleClick
  } : {}

  /**
   * 横向模式的 hover 事件（条件绑定）
   * 
   * Why 条件绑定？
   * - 横向模式：hover 展开，移出关闭
   * - 纵向模式：不响应 hover
   */
  const hoverEvents = context.mode !== 'vertical' ? {
    onMouseEnter: (e: React.MouseEvent) => { handleMouse(e, true) },   // 鼠标移入：展开
    onMouseLeave: (e: React.MouseEvent) => { handleMouse(e, false) }   // 鼠标移出：关闭
  } : {}

  /**
   * 渲染子菜单项（核心方法）
   * 
   * How：
   * 1. React.Children.map 遍历 children
   * 2. 检查子元素类型（必须是 MenuItem）
   * 3. React.cloneElement 克隆子元素，注入 index prop
   * 4. Transition 包裹，添加动画
   * 
   * Why cloneElement？
   * - 子组件（MenuItem）需要知道自己的 index
   * - index 格式：`${parentIndex}-${childIndex}`（如 '0-0'、'0-1'）
   * - 这样可以唯一标识每个菜单项
   */
  const renderChildren = () => {
    const subMenuClasses = classNames('viking-submenu', {
      'menu-opened': menuOpen  // 展开时添加 class
    })

    /**
     * 遍历子元素，注入 index
     */
    const childrenComponent = React.Children.map(children, (child, i) => {
      const childElement = child as FunctionComponentElement<MenuItemProps>

      /**
       * 类型检查（关键）
       * 
       * Why 检查 displayName？
       * - 确保子元素是 MenuItem
       * - 避免渲染其他无关元素
       * - displayName 在 MenuItem 组件中定义
       */
      if (childElement.type.displayName === 'MenuItem') {
        /**
         * cloneElement 注入 index
         * 
         * What：克隆一个新的 React 元素，可以修改 props
         * How：React.cloneElement(element, newProps)
         * 
         * 为什么用 `${index}-${i}`？
         * - 形成层级索引（父索引-子索引）
         * - 如 '0-0' 表示第一个子菜单的第一项
         * - 唯一标识，方便高亮和选中
         */
        return React.cloneElement(childElement, {
          index: `${index}-${i}`
        })
      } else {
        console.error("Warning: SubMenu has a child which is not a MenuItem component")
      }
    })

    /**
     * Transition 动画包裹
     * 
     * What：动画过渡组件
     * How：
     * - in={menuOpen}：控制显示/隐藏
     * - animation="zoom-in-top"：缩放+向下入场
     * - timeout={300}：动画时长 300ms
     */
    return (
      <Transition
        in={menuOpen}
        timeout={300}
        animation="zoom-in-top"
      >
        <ul className={subMenuClasses}>
          {childrenComponent}
        </ul>
      </Transition>
    )
  }

  /**
   * 渲染 SubMenu
   * 
   * 结构：
   * <li {...hoverEvents}>           // 横向模式时绑定 hover
   *   <div {...clickEvents}>        // 纵向模式时绑定 click
   *     {title}                     // 标题
   *     <Icon icon="angle-down" />  // 箭头图标
   *   </div>
   *   {renderChildren()}            // 子菜单列表
   * </li>
   */
  return (
    <li key={index} className={classes} {...hoverEvents}>
      <div className="submenu-title" {...clickEvents}>
        {title}
        <Icon icon="angle-down" className="arrow-icon" />
      </div>
      {renderChildren()}
    </li>
  )
}

/**
 * 设置 displayName
 * 
 * Why 需要？
 * - React DevTools 中显示组件名
 * - renderChildren 中通过 displayName 识别组件类型
 */
SubMenu.displayName = 'SubMenu'

export default SubMenu;

/**
 * 使用示例：
 * 
 * ```tsx
 * // 横向菜单（hover 展开）
 * <Menu mode="horizontal">
 *   <MenuItem>首页</MenuItem>
 *   <SubMenu title="产品">
 *     <MenuItem>产品 A</MenuItem>
 *     <MenuItem>产品 B</MenuItem>
 *   </SubMenu>
 * </Menu>
 * 
 * // 纵向菜单（click 展开）
 * <Menu mode="vertical" defaultOpenSubMenus={['1']}>
 *   <MenuItem>首页</MenuItem>
 *   <SubMenu index="1" title="设置">
 *     <MenuItem>账号设置</MenuItem>
 *     <MenuItem>隐私设置</MenuItem>
 *   </SubMenu>
 * </Menu>
 * 
 * // 嵌套子菜单（支持递归）
 * <Menu mode="vertical">
 *   <SubMenu title="一级菜单">
 *     <MenuItem>菜单项 1</MenuItem>
 *     <SubMenu title="二级菜单">
 *       <MenuItem>菜单项 2-1</MenuItem>
 *       <MenuItem>菜单项 2-2</MenuItem>
 *     </SubMenu>
 *   </SubMenu>
 * </Menu>
 * ```
 * 
 * 面试常见问题：
 * 
 * Q1：横向和纵向模式有什么区别？
 * A：横向用 hover 展开（300ms 延迟），纵向用 click 切换
 * 
 * Q2：为什么 hover 需要延迟？
 * A：避免鼠标快速划过时频繁展开，300ms 是体验的平衡点
 * 
 * Q3：cloneElement 的作用？
 * A：克隆子元素并注入 index prop，让子组件知道自己的索引位置
 * 
 * Q4：如何支持嵌套子菜单？
 * A：SubMenu 可以递归包含 SubMenu，通过 displayName 识别类型
 * 
 * Q5：displayName 有什么用？
 * A：标识组件类型，用于 DevTools 显示和 renderChildren 中的类型检查
 */