/**
 * Progress 进度条组件
 * 
 * What（是什么）：
 *   展示任务完成进度的可视化组件
 * 
 * Why（为什么需要）：
 *   - 反馈操作进度（文件上传、数据加载等）
 *   - 提升用户体验（知道还需等待多久）
 *   - 减少用户焦虑（看到进度在前进）
 * 
 * How（核心实现）：
 *   1. 两层 div 结构：outer（背景条）+ inner（进度条）
 *   2. percent 控制 inner 的宽度（百分比）
 *   3. theme 控制颜色（通过 class）
 *   4. strokeHeight 控制高度
 * 
 * 使用场景：
 *   - 文件上传进度
 *   - 任务完成度
 *   - 数据加载状态
 * 
 * 技术亮点（面试重点）：
 *   - CSS 宽度动画实现进度效果
 *   - 动态样式（style 属性）
 *   - 条件渲染（showText）
 */

import React, { FC } from 'react'
import { ThemeProps } from '../Icon/icon'

/**
 * ProgressProps 接口
 * 
 * What：Progress 组件的 props
 * 
 * 属性说明：
 * - percent：进度百分比（0-100）
 * - strokeHeight：进度条高度（px）
 * - showText：是否显示百分比文字
 * - styles：自定义样式（整个容器）
 * - theme：主题色（影响进度条颜色）
 */
export interface ProgressProps {
  /**进度百分比，0-100 */
  percent: number;
  /**进度条高度（px） */
  strokeHeight?: number;
  /**是否显示百分比文字 */
  showText?: boolean;
  /**自定义样式 */
  styles?: React.CSSProperties;
  /**主题色 */
  theme?: ThemeProps;
}

/**
 * Progress 进度条组件
 * 
 * What：展示任务完成进度
 * 
 * 使用示例：
 * ```tsx
 * // 基础用法
 * <Progress percent={30} />
 * 
 * // 自定义主题
 * <Progress percent={60} theme="success" />
 * <Progress percent={90} theme="danger" />
 * 
 * // 自定义高度
 * <Progress percent={50} strokeHeight={30} />
 * 
 * // 隐藏文字
 * <Progress percent={70} showText={false} />
 * 
 * // 文件上传示例
 * const [uploadProgress, setUploadProgress] = useState(0)
 * 
 * axios.post(url, formData, {
 *   onUploadProgress: (progressEvent) => {
 *     const percent = Math.round(
 *       (progressEvent.loaded * 100) / progressEvent.total
 *     )
 *     setUploadProgress(percent)
 *   }
 * })
 * 
 * <Progress percent={uploadProgress} />
 * ```
 * 
 * How 工作原理：
 * 1. outer 层：固定宽度的背景条（灰色）
 * 2. inner 层：宽度根据 percent 动态变化（主题色）
 * 3. CSS transition 实现平滑过渡
 * 4. inner-text：显示在进度条内部的百分比文字
 */
const Progress: FC<ProgressProps> = (props) => {
  /**
   * 解构 props
   * 
   * percent：进度值（0-100）
   * strokeHeight：高度（默认 15px）
   * showText：是否显示文字（默认 true）
   * styles：自定义样式
   * theme：主题色（默认 primary）
   */
  const {
    percent,
    strokeHeight,
    showText,
    styles,
    theme,
  } = props

  /**
   * 渲染进度条
   * 
   * 结构：
   * <div className="viking-progress-bar">              // 最外层容器
   *   <div className="viking-progress-bar-outer">      // 背景条（灰色）
   *     <div className="viking-progress-bar-inner">    // 进度条（主题色）
   *       <span className="inner-text">30%</span>      // 百分比文字（可选）
   *     </div>
   *   </div>
   * </div>
   * 
   * 关键点：
   * 1. outer 高度由 strokeHeight 控制
   * 2. inner 宽度由 percent 控制（如：width: 30%）
   * 3. color-primary 等 class 控制颜色
   * 4. showText 条件渲染百分比文字
   * 
   * 面试点：为什么需要两层 div？
   * - outer：提供固定宽度的背景（100%），显示未完成部分
   * - inner：宽度动态变化（0-100%），显示已完成部分
   * - 这样可以清晰区分完成和未完成的视觉效果
   */
  return (
    <div className="viking-progress-bar" style={styles}>
      {/* 外层背景条 */}
      <div
        className="viking-progress-bar-outer"
        style={{ height: `${strokeHeight}px` }}  // 动态高度
      >
        {/* 内层进度条 */}
        <div
          className={`viking-progress-bar-inner color-${theme}`}  // 主题色 class
          style={{ width: `${percent}%` }}  // 动态宽度（关键）
        >
          {/* 百分比文字（条件渲染） */}
          {showText && <span className="inner-text">{`${percent}%`}</span>}
        </div>
      </div>
    </div>
  )
}

/**
 * 默认属性
 * 
 * strokeHeight: 15
 * - 默认高度 15px（适中大小）
 * - 太小看不清，太大占空间
 * 
 * showText: true
 * - 默认显示百分比文字
 * - 让用户知道具体进度
 * 
 * theme: "primary"
 * - 默认主题色（蓝色）
 * - 与其他组件保持一致
 * 
 * 面试点：为什么 percent 没有默认值？
 * - percent 是核心数据，必须由父组件提供
 * - 没有合理的默认值（0% 和 100% 都不合适）
 * - 强制要求传入，避免误用
 */
Progress.defaultProps = {
  strokeHeight: 15,    // 默认高度
  showText: true,      // 默认显示文字
  theme: "primary",    // 默认主题色
}

export default Progress

/**
 * 面试常见问题：
 * 
 * Q1：如何实现进度条的动画效果？
 * A：
 * - 通过 CSS transition 实现（在 _style.scss 中定义）
 * - width 属性变化时自动过渡
 * - 示例：transition: width 0.6s ease
 * 
 * Q2：为什么用两层 div 结构？
 * A：
 * - outer：固定宽度背景（未完成部分）
 * - inner：动态宽度前景（已完成部分）
 * - 视觉效果：清晰区分完成和未完成
 * 
 * Q3：percent 如果超过 100 或小于 0 怎么办？
 * A：
 * - 组件本身不做限制（简化实现）
 * - 应该在父组件中处理：Math.min(100, Math.max(0, percent))
 * - 或者在组件内部添加边界检查
 * 
 * Q4：如何改变进度条颜色？
 * A：
 * - 方式 1：使用 theme 属性（推荐）
 * - 方式 2：在 _style.scss 中添加新的 color-xxx class
 * - 方式 3：使用 styles 属性直接设置（不推荐）
 * 
 * Q5：进度条适合哪些场景？
 * A：
 * - 文件上传/下载（配合 axios onUploadProgress）
 * - 多步骤表单（显示当前步骤）
 * - 任务完成度（如问卷填写）
 * - 数据加载（如首屏加载进度）
 * 
 * Q6：如何实现条纹进度条？
 * A：
 * - 在 CSS 中添加 background-image: linear-gradient
 * - 定义条纹图案
 * - 添加动画让条纹移动
 */
