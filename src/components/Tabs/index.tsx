// Tabs 组件入口
// 标签页，支持切换、禁用、动画、垂直/水平布局
// 典型用法：<Tabs><TabItem label="Tab1">内容</TabItem></Tabs>
import { FC } from 'react'
import Tabs, { TabsProps } from './tabs'
import TabItem, { TabItemProps } from './tabItem'

export type ITabsComponent = FC<TabsProps> & {
  Item: FC<TabItemProps>
}
const TransTabs = Tabs as ITabsComponent
TransTabs.Item = TabItem

export default TransTabs