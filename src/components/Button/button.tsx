import React, { FC, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'
import classNames from 'classnames'
export type ButtonSize = 'lg' | 'sm'
export type ButtonType = 'primary' | 'default' | 'danger' | 'link'

interface BaseButtonProps {
  className?: string;
  disabled?: boolean;
  size?: ButtonSize;
  btnType?: ButtonType;
  children: React.ReactNode;
  href?: string;
}

type NativeButtonProps = BaseButtonProps & ButtonHTMLAttributes<HTMLElement>
type AnchorButtonProps = BaseButtonProps & AnchorHTMLAttributes<HTMLElement>
export type ButtonProps = Partial<NativeButtonProps & AnchorButtonProps>
/**
 * Button 组件
 * 页面中最常用的按钮元素，适合于完成特定的交互，支持 HTML button 和 a 链接 的所有属性
 * What: 提供统一样式和行为的按钮，支持多种类型、尺寸、禁用、跳转等
 * Why: 让按钮风格一致、易于扩展和维护，支持 link 跳转和原生 button 的所有功能
 * How: 通过 props 控制类型、尺寸、禁用等，自动切换渲染 <button> 或 <a>
 */
export const Button: FC<ButtonProps> = (props) => {
  const {
    btnType,
    className,
    disabled,
    size,
    children,
    href,
    ...restProps   // 其它原生属性（如 onClick）
  } = props

  const classes = classNames('btn', className, {
    [`btn-${btnType}`]: btnType,
    [`btn-${size}`]: size,
    'disabled': (btnType === 'link') && disabled
  })
  // 如果是 link 类型且有 href，则渲染 <a> 标签
  // Why: link 类型需要跳转，且 a 标签没有 disabled 属性，只能用 class 控制样式
  if (btnType === 'link' && href) {
    return (
      <a
        className={classes}
        href={href}
        {...restProps}
      >
        {children}
      </a>
    )
  } else {
    return (
      <button
        className={classes}
        disabled={disabled}
        {...restProps}
      >
        {children}
      </button>
    )
  }
}

Button.defaultProps = {
  disabled: false,
  btnType: 'default'
}

export default Button;