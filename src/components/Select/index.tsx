// Select 组件入口
// 下拉选择框，支持多选、搜索、禁用、分组
// 典型用法：<Select><Option value="A">A</Option></Select>
import { FC } from 'react'

import Select, { SelectProps } from './select'
import Option, { SelectOptionProps} from './option'

export type ISelectComponent = FC<SelectProps> & {
  Option: FC<SelectOptionProps>
}

const TransSelect = Select as ISelectComponent
TransSelect.Option = Option

export default TransSelect;