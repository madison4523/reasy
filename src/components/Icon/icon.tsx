/**
 * Icon 图标组件,支持主题色切换
 * 
 * Why（为什么需要）：
 *   - 统一项目中的图标风格
 *   - 自动适配组件库的主题色（primary、danger 等）
 *   - 简化 FontAwesome 的使用
 * 
 * How（核心实现）：
 *   1. extends FontAwesomeIconProps：继承所有 FontAwesome 属性
 *   2. 新增 theme 属性：自动应用主题色
 *   3. classNames 动态拼接：icon-primary、icon-danger 等
 * 
 * 技术亮点（面试重点）：
 *   - 第三方库封装（FontAwesome）
 *   - 类型继承（extends）
 *   - 主题系统集成
 */

import React, { FC } from 'react'
import classNames from 'classnames'
import { FontAwesomeIcon, FontAwesomeIconProps } from '@fortawesome/react-fontawesome'

/**
 * ThemeProps 类型
 * 
 * What：组件库支持的八种主题色
 * Why：与 Button、Alert 等组件的主题保持一致
 */
export type ThemeProps = 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'danger' | 'light' | 'dark'

/**
 * IconProps 接口
 * 
 * What：Icon 组件的 props
 * Why extends FontAwesomeIconProps？
 * - 继承 FontAwesome 的所有属性（icon、size、spin、rotation 等）
 * - 用户可以使用所有 FontAwesome 的功能
 * 
 * 新增属性：
 * - theme：主题色，会添加对应的 CSS class（icon-primary 等）
 */
export interface IconProps extends FontAwesomeIconProps {
  /**支持框架主题，根据主题显示不同的颜色 */
  theme?: ThemeProps
}

/**
 * Icon 图标组件
 * 
 * What：统一的图标组件
 * 
 * 使用示例：
 * ```tsx
 * // 基础用法
 * <Icon icon="coffee" />
 * 
 * // 带主题色
 * <Icon icon="check-circle" theme="success" />
 * <Icon icon="exclamation-circle" theme="danger" />
 * 
 * // FontAwesome 原生属性
 * <Icon icon="spinner" spin />  // 旋转动画
 * <Icon icon="arrow-right" size="2x" />  // 大尺寸
 * <Icon icon="home" rotation={90} />  // 旋转 90 度
 * 
 * // 自定义 class
 * <Icon icon="user" className="my-icon" theme="primary" />
 * ```
 * 
 * 支持的图标库：
 * - FontAwesome Free Solid Icons
 * - 查看所有图标：https://fontawesome.com/icons?d=gallery&s=solid&m=free
 * 
 * How 工作流程：
 * 1. 用户传入 icon="check" theme="success"
 * 2. 组件生成 class：viking-icon icon-success
 * 3. CSS 根据 .icon-success 应用绿色
 */
export const Icon: FC<IconProps> = (props) => {
  const { className, theme, ...restProps } = props

  const classes = classNames('viking-icon', className, {
    [`icon-${theme}`]: theme  // 如：icon-primary
  })

  /**
   * 渲染 FontAwesomeIcon
   * 
   * FontAwesome 常用属性：
   * - icon：图标名称（必需）
   * - size：尺寸（xs、sm、lg、2x、3x 等）
   * - spin：旋转动画
   * - pulse：脉冲动画
   * - rotation：旋转角度（90、180、270）
   * - flip：翻转（horizontal、vertical）
   */
  return (
    <FontAwesomeIcon className={classes} {...restProps} />
  )
}

export default Icon

/**
 * 面试常见问题：
 * 
 * Q1：为什么要封装 FontAwesome？
 * A：
 * - 统一样式：添加 viking-icon 基础 class
 * - 主题集成：通过 theme 属性自动应用主题色
 * - 简化使用：默认配置符合项目需求
 * 
 * Q2：theme 和 className 的区别？
 * A：
 * - theme：预设的主题色（8 种），自动生成 icon-xxx class
 * - className：完全自定义的 class，可以添加任意样式
 * - 两者可以同时使用
 * 
 * Q3：如何添加新的图标？
 * A：
 * 1. 在 src/index.tsx 中导入图标：
 *    import { faNewIcon } from '@fortawesome/free-solid-svg-icons'
 * 2. 添加到 library：
 *    library.add(faNewIcon)
 * 3. 使用：<Icon icon="new-icon" />
 * 
 * Q4：为什么用 extends 而不是 &（交叉类型）？
 * A：
 * - FontAwesomeIconProps 是 interface，适合用 extends
 * - extends 语义更清晰（继承关系）
 * - 两者功能相似，但 extends 更符合 OOP 思维
 * 
 * Q5：如何自定义图标颜色？
 * A：
 * - 方式 1：使用 theme 属性（推荐）
 * - 方式 2：传入 className，在 CSS 中定义颜色
 * - 方式 3：使用 style 属性直接设置（不推荐）
 */