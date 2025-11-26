// WHAT: Icon 图标组件，基于 FontAwesome，支持主题色
// WHY: 统一图标风格，便于扩展和维护，适配不同主题
// HOW: 通过 theme 属性切换颜色，classNames 拼接，复用 FontAwesomeIcon
import React, { FC } from 'react'
import classNames from 'classnames'
import { FontAwesomeIcon, FontAwesomeIconProps } from '@fortawesome/react-fontawesome'

export type ThemeProps = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'light' | 'dark'

export interface IconProps extends FontAwesomeIconProps {
  /** 支持框架主题 根据主题显示不同的颜色 */
  theme? : ThemeProps
}

/**
 * WHAT: Icon 图标组件，基于 FontAwesome，支持主题色
 * WHY: 统一图标风格，便于扩展和维护，适配不同主题
 * HOW: 通过 theme 属性切换颜色，classNames 拼接，复用 FontAwesomeIcon
 * 支持 react-fontawesome 的所有属性 https://github.com/FortAwesome/react-fontawesome#basic
 * 支持 fontawesome 所有 free-solid-icons https://fontawesome.com/icons?d=gallery&s=solid&m=free
 * ### 引用方法
 * ~~~js
 * import { Icon } from 'vikingship'
 * ~~~
 */
export const Icon: FC<IconProps> = (props) => {
  // WHAT: 解构 props，获取 className、theme 及其它 FontAwesome 属性
  // WHY: 支持自定义样式和主题色，灵活扩展
  // HOW: classNames 拼接，theme 控制颜色
  const { className, theme, ...restProps } = props
  const classes = classNames('viking-icon', className, {
    [`icon-${theme}`]: theme
  })
  // WHAT: 渲染 FontAwesomeIcon
  // WHY: 复用官方组件，支持所有属性和主题色
  // HOW: 传递 className 和其它 props
  return (
    <FontAwesomeIcon className={classes} {...restProps} />
  )
}

export default Icon;