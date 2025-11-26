// WHAT: Progress 进度条组件，展示任务完成度
// WHY: 反馈操作进度，提升用户体验
// HOW: 通过 percent、theme、showText 控制样式和内容
import React, { FC } from 'react'
import { ThemeProps } from '../Icon/icon'
export interface ProgressProps {
  percent: number;
  strokeHeight?: number;
  showText?: boolean;
  styles?: React.CSSProperties;
  theme?: ThemeProps;
}

/**
 * WHAT: Progress 进度条组件，展示任务完成度
 * WHY: 反馈操作进度，提升用户体验
 * HOW: percent 控制宽度，theme 控制颜色，showText 控制文本
 */
const Progress: FC<ProgressProps> = (props) => {
  // WHAT: 解构 props，获取所有配置项
  // WHY: 便于后续使用和扩展
  // HOW: 取出 percent、strokeHeight、showText、styles、theme
  const {
    percent,
    strokeHeight,
    showText,
    styles,
    theme,
  } = props
  // WHAT: 渲染进度条结构
  // WHY: 展示进度、支持自定义高度和颜色
  // HOW: 条件渲染文本，动态宽度
  return (
    <div className="viking-progress-bar" style={styles}>
      <div className="viking-progress-bar-outer" style={{ height: `${strokeHeight}px`}}>
        <div 
          className={`viking-progress-bar-inner color-${theme}`}
          style={{width: `${percent}%`}}
        >
          {showText && <span className="inner-text">{`${percent}%`}</span>}
        </div>
      </div>
    </div>
  )
}

Progress.defaultProps = {
  strokeHeight: 15,
  showText: true,
  theme: "primary",
}
export default Progress;
