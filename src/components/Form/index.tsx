// Form 组件入口
// 表单容器，支持表单项校验、布局、提交、重置等
// 典型用法：<Form><FormItem name="username" /></Form>
import { FC } from 'react'
import Form from './form'
import Item, { FormItemProps } from './formItem'

export type IFormComponent = typeof Form & {
  Item: FC<FormItemProps>
}
const TransForm: IFormComponent = Form as IFormComponent
TransForm.Item = Item

export default TransForm;