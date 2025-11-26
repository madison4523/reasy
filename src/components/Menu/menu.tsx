// WHAT: Menu 导航菜单组件，支持横向/纵向、下拉、选中
// WHY: 网站导航、分组、层级展示，提升交互体验
// HOW: 通过 context 传递状态，动态渲染子项，支持选中和展开
import React, { FC, useState, createContext, CSSProperties, ReactNode } from 'react'
import classNames from 'classnames'
import { MenuItemProps } from './menuItem'

type MenuMode = 'horizontal' | 'vertical'
export interface MenuProps {
  /**默认 active 的菜单项的索引值 */
  defaultIndex?: string;
  className?: string;
  /**菜单类型 横向或者纵向 */
  mode?: MenuMode;
  style?: CSSProperties;
  /**点击菜单项触发的回掉函数 */
  onSelect?: (selectedIndex: string) => void;
  /**设置子菜单的默认打开 只在纵向模式下生效 */
  defaultOpenSubMenus?: string[];
  children?: ReactNode;
}
interface IMenuContext {
  index: string;
  onSelect?: (selectedIndex: string) => void;
  mode?: MenuMode;
  defaultOpenSubMenus?: string[];  
}

export const MenuContext = createContext<IMenuContext>({index: '0'})
/**
 * WHAT: Menu 导航菜单组件，支持横向/纵向、下拉、选中
 * WHY: 网站导航、分组、层级展示，提升交互体验
 * HOW: context 传递状态，动态渲染子项，支持选中和展开
 * ```js
 * import { Menu } from 'vikingship'
 * // 然后可以使用 Menu.Item 和 Menu.Submenu 访问选项和子下拉菜单组件
 * ```
 */
export const Menu: FC<MenuProps> = (props) => {
  // WHAT: 解构 props，获取所有配置项
  // WHY: 便于后续使用和扩展
  // HOW: 取出 className、mode、style、children、defaultIndex、onSelect、defaultOpenSubMenus
  const { className, mode, style, children, defaultIndex, onSelect, defaultOpenSubMenus } = props
  // WHAT: 当前选中项状态
  // WHY: 支持高亮和切换
  // HOW: useState 管理 currentActive
  const [ currentActive, setActive ] = useState(defaultIndex)
  // WHAT: 计算菜单样式 class
  // WHY: 支持横向/纵向切换
  // HOW: classNames 拼接
  const classes = classNames('viking-menu', className, {
    'menu-vertical': mode === 'vertical',
    'menu-horizontal': mode !== 'vertical',
  })
  // WHAT: 菜单项点击事件
  // WHY: 切换选中项，通知父组件
  // HOW: setActive 并回调 onSelect
  const handleClick = (index: string) => {
    setActive(index)
    if(onSelect) {
      onSelect(index)
    }
  }
  // WHAT: context 传递给子组件
  // WHY: 支持子菜单、选中、展开
  // HOW: 组装 passedContext
  const passedContext: IMenuContext = {
    index: currentActive ? currentActive : '0',
    onSelect: handleClick,
    mode,
    defaultOpenSubMenus,
  }
  // WHAT: 渲染所有子菜单项
  // WHY: 支持 MenuItem/SubMenu 动态扩展
  // HOW: React.Children.map + cloneElement
  const renderChildren = () => {
    return React.Children.map(children, (child, index) => {
      const childElement = child as React.FunctionComponentElement<MenuItemProps>
      const { displayName } = childElement.type
      if (displayName === 'MenuItem' || displayName === 'SubMenu') {
        return React.cloneElement(childElement, {
          index: index.toString()
        })
      } else {
        console.error("Warning: Menu has a child which is not a MenuItem component")
      }
    })
  }
  // WHAT: 渲染菜单结构
  // WHY: 提供 context，支持自定义样式
  // HOW: Provider 包裹，ul 渲染
  return (
    <ul className={classes} style={style} data-testid="test-menu">
      <MenuContext.Provider value={passedContext}>
        {renderChildren()}
      </MenuContext.Provider>
    </ul>
  )
}
Menu.defaultProps = {
  defaultIndex: '0',
  mode: 'horizontal',
  defaultOpenSubMenus: [],
}

export default Menu;