// WHAT: Input 输入框组件，支持多种扩展（图标、前后缀、大小、禁用）
// WHY: 表单基础控件，适用于各种输入场景，支持自定义样式和功能
// HOW: 通过 props 控制样式和行为，forwardRef 支持 ref，classNames 动态拼接
import React, { ReactElement, InputHTMLAttributes, ChangeEvent, forwardRef } from 'react'
import classNames from 'classnames'
import { IconProp } from '@fortawesome/fontawesome-svg-core'
import Icon from '../Icon/icon'

type InputSize = 'lg' | 'sm'
export interface InputProps extends Omit<InputHTMLAttributes<HTMLElement>, 'size' > {
  /**是否禁用 Input */
  disabled?: boolean;
  /**设置 input 大小，支持 lg 或者是 sm */
  size?: InputSize;
  /**添加图标，在右侧悬浮添加一个图标，用于提示 */
  icon?: IconProp;
  /**添加前缀 用于配置一些固定组合 */
  prepend?: string | ReactElement;
  /**添加后缀 用于配置一些固定组合 */
  append?: string | ReactElement;
  onChange? : (e: ChangeEvent<HTMLInputElement>) => void;
}

/**
 * WHAT: Input 输入框组件，支持多种扩展（图标、前后缀、大小、禁用）
 * WHY: 表单基础控件，适用于各种输入场景，支持自定义样式和功能
 * HOW: 通过 props 控制样式和行为，forwardRef 支持 ref，classNames 动态拼接
 * ~~~js
 * import { Input } from 'vikingship'
 * ~~~
 * 支持 HTMLInput 的所有基本属性
 */
export const Input = forwardRef<HTMLInputElement, InputProps>((props, ref) => {
  // WHAT: 解构 props，获取所有配置项
  // WHY: 便于后续使用和扩展
  // HOW: 取出 disabled、size、icon、prepend、append、style、restProps
  const {
    disabled,
    size,
    icon,
    prepend,
    append,
    style,
    ...restProps
  } = props
  // WHAT: 计算输入框样式 class
  // WHY: 支持多种状态和组合
  // HOW: classNames 拼接
  const cnames = classNames('viking-input-wrapper', {
    [`input-size-${size}`]: size,
    'is-disabled': disabled,
    'input-group': prepend || append,
    'input-group-append': !!append,
    'input-group-prepend': !!prepend
  })
  // WHAT: 处理受控组件 value
  // WHY: 保证 value 不为 undefined/null，避免 React 报错
  // HOW: fixControlledValue
  const fixControlledValue = (value: any) => {
    if (typeof value === 'undefined' || value === null) {
      return ''
    }
    return value
  }
  if('value' in props) {
    delete restProps.defaultValue
    restProps.value = fixControlledValue(props.value)
  }
  // WHAT: 渲染输入框结构
  // WHY: 支持图标、前后缀、禁用等
  // HOW: 条件渲染各部分，forwardRef 绑定 ref
  return (
    <div className={cnames} style={style}>
      {prepend && <div className="viking-input-group-prepend">{prepend}</div>}
      {icon && <div className="icon-wrapper"><Icon icon={icon} title={`title-${icon}`}/></div>}
      <input
        ref={ref}
        className="viking-input-inner"
        disabled={disabled}
        {...restProps}
      />
      {append && <div className="viking-input-group-append">{append}</div>}
    </div>
  )
})

export default Input;