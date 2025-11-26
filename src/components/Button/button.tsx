// 引入 React 及类型定义
import React, { FC, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'
// 引入 classNames 工具库，用于动态拼接 className
import classNames from 'classnames'

// 按钮支持的尺寸类型
export type ButtonSize = 'lg' | 'sm'
// 按钮支持的样式类型
export type ButtonType = 'primary' | 'default' | 'danger' | 'link'

// 基础 props 类型，所有按钮都支持
interface BaseButtonProps {
  className?: string; // 额外自定义 class
  /**设置 Button 的禁用 */
  disabled?: boolean; // 是否禁用
  /**设置 Button 的尺寸 */
  size?: ButtonSize; // 按钮尺寸
  /**设置 Button 的类型 */
  btnType?: ButtonType; // 按钮类型
  children: React.ReactNode; // 按钮内容
  href?: string; // link 类型时跳转地址
}
// 原生 button 支持的所有属性
type NativeButtonProps = BaseButtonProps & ButtonHTMLAttributes<HTMLElement>
// a 标签支持的所有属性
type AnchorButtonProps = BaseButtonProps & AnchorHTMLAttributes<HTMLElement>
// ButtonProps 支持所有 button 和 a 的属性，且都为可选（Partial）
export type ButtonProps = Partial<NativeButtonProps & AnchorButtonProps>
/**
 * Button 组件
 * 页面中最常用的按钮元素，适合于完成特定的交互，支持 HTML button 和 a 链接 的所有属性
 * 
 * What: 提供统一样式和行为的按钮，支持多种类型、尺寸、禁用、跳转等
 * Why: 让按钮风格一致、易于扩展和维护，支持 link 跳转和原生 button 的所有功能
 * How: 通过 props 控制类型、尺寸、禁用等，自动切换渲染 <button> 或 <a>
 * 
 * ### 引用方法
 * ```javascript
 * import { Button } from 'vikingship'
 * <Button btnType="primary" size="lg">主要按钮</Button>
 * <Button btnType="link" href="https://...">跳转</Button>
 * ```
 */
export const Button: FC<ButtonProps> = (props) => {
  // 解构 props，获取所有传入参数
  const { 
    btnType,      // 按钮类型（决定样式）
    className,     // 额外 class
    disabled,      // 是否禁用
    size,          // 按钮尺寸
    children,      // 按钮内容
    href,          // link 类型时跳转地址
    ...restProps   // 其它原生属性（如 onClick）
  } = props
  // 动态生成 className
  // classNames('btn', className, { ... })
  // - btn: 基础样式
  // - btn-lg / btn-sm: 尺寸样式
  // - btn-primary / btn-danger / btn-link: 类型样式
  // - disabled: link 类型且禁用时，a 标签需要加 disabled class
  const classes = classNames('btn', className, {
    [`btn-${btnType}`]: btnType,
    [`btn-${size}`]: size,
    'disabled': (btnType === 'link') && disabled
  })
  // 如果是 link 类型且有 href，则渲染 <a> 标签
  // Why: link 类型需要跳转，且 a 标签没有 disabled 属性，只能用 class 控制样式
  if (btnType === 'link' && href ) {
    return (
      <a
        className={classes} // 动态 class
        href={href}          // 跳转地址
        {...restProps}       // 其它 a 标签属性
      >
        {children}
      </a>
    )
  } else {
    // 其它类型渲染原生 <button>
    // Why: button 支持 disabled 属性，语义更明确
    return (
      <button
        className={classes} // 动态 class
        disabled={disabled} // 是否禁用
        {...restProps}      // 其它 button 属性
      >
        {children}
      </button>
    )
  }
}

// 默认 props 设置
// disabled 默认为 false，btnType 默认为 default
Button.defaultProps = {
  disabled: false,
  btnType: 'default'
}

// 导出组件（支持 import Button from ...）
export default Button;