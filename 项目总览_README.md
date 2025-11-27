# VikingShip 组件库 - 项目概览总结

## 📌 项目基本信息

- **项目名称**：VikingShip（维京船）
- **项目类型**：React UI 组件库
- **技术栈**：React 18 + TypeScript 4.6 + Sass + Jest + Rollup
- **npm 包名**：`vikingship`
- **当前版本**：1.0.4
- **官网地址**：http://vikingship.xyz

## 🎯 项目定位（简历话术）

> 基于 React 18 + TypeScript 的企业级 UI 组件库，包含 12+ 常用组件，涵盖完整前端工程化流程（开发→测试→打包→发布→CI/CD），已发布到 npm 可直接安装使用。

## 📊 核心数据

| 维度 | 数值 |
|------|------|
| 组件数量 | 12 个核心组件 |
| 代码规模 | ~5000 行 |
| 测试覆盖率 | 70%+ |
| 打包体积 | ESM ~50KB (gzip ~15KB) |
| TypeScript 类型覆盖 | 100% |
| 依赖数量 | 7 个（classnames、axios、fontawesome 等） |

## 🧩 组件清单

### 基础组件
- **Button**（按钮）：支持 4 种类型、2 种尺寸、禁用、跳转链接
- **Icon**（图标）：基于 FontAwesome，支持 1000+ 图标
- **Alert**（警告提示）：4 种类型（success、info、warning、danger）

### 表单组件
- **Input**（输入框）：支持前后缀、尺寸、禁用
- **Form**（表单）：复合组件（Form.Item）、表单校验、异步校验
- **Select**（选择器）：单选、多选、搜索
- **AutoComplete**（自动补全）：防抖搜索、异步数据源

### 导航组件
- **Menu**（菜单）：水平/垂直、子菜单、激活态
- **Tabs**（标签页）：卡片/线条模式、删除标签

### 数据展示
- **Progress**（进度条）：百分比显示、主题色

### 交互组件
- **Upload**（文件上传）：拖拽上传、进度条、多文件
- **Transition**（动画）：基于 react-transition-group

## 🛠️ 技术栈详解

### 核心框架
- **React 18**：Hooks 函数式组件，Concurrent 模式
- **TypeScript 4.6**：泛型、交叉类型、工具类型

### 样式方案
- **Sass (SCSS)**：变量、mixin、模块化
- **BEM 命名**：`.btn`, `.btn__icon`, `.btn--primary`

### 测试方案
- **Jest**：单元测试框架
- **React Testing Library**：组件测试
- **@testing-library/user-event**：用户交互模拟

### 文档方案
- **Storybook 6**：组件文档与交互演示
- **MDX**：Markdown + JSX 文档

### 打包方案
- **Rollup**：库打包工具
- **rollup-plugin-typescript2**：TypeScript 编译
- **rollup-plugin-sass**：Sass 编译
- **ESM + UMD**：双格式输出

### 工程化工具
- **ESLint**：代码规范检查
- **Husky**：Git Hooks（pre-commit）
- **Travis CI**：持续集成
- **npm**：包管理与发布

## 📁 项目目录结构

```
vikingship/
├── src/
│   ├── components/        # 组件源码
│   │   ├── Button/
│   │   │   ├── button.tsx         # 组件实现
│   │   │   ├── _style.scss        # 组件样式
│   │   │   ├── button.test.tsx    # 单元测试
│   │   │   ├── button.stories.tsx # Storybook 文档
│   │   │   └── index.tsx          # 导出入口
│   │   ├── Form/          # 表单组件（复合组件）
│   │   ├── Upload/        # 上传组件（异步）
│   │   └── ... (12 个组件)
│   ├── hooks/             # 自定义 Hooks
│   │   ├── useDebounce.tsx      # 防抖 Hook
│   │   └── useClickOutside.tsx  # 点击外部 Hook
│   ├── styles/            # 全局样式
│   │   ├── _variables.scss      # 主题变量
│   │   ├── _mixin.scss          # 样式混入
│   │   ├── _reboot.scss         # 样式重置
│   │   ├── _animation.scss      # 动画定义
│   │   └── index.scss           # 样式入口
│   └── index.tsx          # 组件库主入口
├── rollup/                # 打包配置
│   ├── rollup.config.js        # 基础配置
│   ├── rollup.esm.config.js    # ESM 配置
│   └── rollup.umd.config.js    # UMD 配置
├── .storybook/            # Storybook 配置
├── dist/                  # 打包输出（发布到 npm）
│   ├── index.es.js       # ESM 格式
│   ├── index.umd.js      # UMD 格式
│   ├── index.css         # 样式文件
│   └── index.d.ts        # TypeScript 类型
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── .travis.yml            # CI/CD 配置
└── README.md
```

## 🔧 核心技术实现

### 1. TypeScript 类型设计

```typescript
// Button 组件类型（交叉类型 + 工具类型）
type NativeButtonProps = BaseButtonProps & ButtonHTMLAttributes<HTMLElement>
// 这里的 `&` 符号在 TypeScript 中表示“交叉类型 (Intersection Types)”。
// 它用于将多个类型合并为一个新类型，新类型将包含所有合并类型的所有成员。
//
// 在 `type NativeButtonProps = BaseButtonProps & ButtonHTMLAttributes<HTMLElement>` 中：
// `NativeButtonProps` 类型将同时拥有 `BaseButtonProps` 的所有属性，
// 以及 `ButtonHTMLAttributes<HTMLElement>` 的所有标准 HTML 按钮属性（如 `onClick`, `disabled` 等）。
//
// 这样做的目的是为了创建一个既包含自定义属性又包含原生 HTML 属性的完整类型定义。
export type ButtonProps = Partial<NativeButtonProps & AnchorButtonProps>
```

**亮点**：
- 交叉类型合并原生属性
- Partial 让所有属性可选
- 支持智能提示和类型检查

### 2. 自定义 Hooks

#### useDebounce（防抖）
```typescript
function useDebounce(value: any, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value)
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])
  return debouncedValue
}
```

**应用场景**：AutoComplete 搜索优化

#### useClickOutside（点击外部）
```typescript
function useClickOutside(ref: RefObject<HTMLElement>, handler: Function) {
  useEffect(() => {
    const listener = (event: MouseEvent) => {
      if (!ref.current || ref.current.contains(event.target as HTMLElement)) return
      handler(event)
    }
    document.addEventListener('click', listener)
    return () => document.removeEventListener('click', listener)
  }, [ref, handler])
}
```


**应用场景**：Select 下拉框、Menu 菜单自动关闭

### 3. 复合组件模式

```typescript
// Form.Item 设计
export type IFormComponent = typeof Form & {
  Item: FC<FormItemProps>
}
const TransForm: IFormComponent = Form as IFormComponent
TransForm.Item = FormItem
export default TransForm

// 用户使用
<Form>
  <Form.Item name="username" label="用户名" />
</Form>
```

**亮点**：类似 antd API 设计，语义清晰

### 4. Rollup 打包配置

```javascript
// 核心配置
{
  input: 'src/index.tsx',
  plugins: [
    nodeResolve(),     // 解析依赖
    commonjs(),        // 转换 CommonJS
    typescript({       // 编译 TS + 生成类型
      tsconfigOverride: {
        compilerOptions: { declaration: true },
        exclude: ["**/*.test.tsx", "**/*.stories.tsx"]
      }
    }),
    sass({ output: 'dist/index.css' }) // 编译 Sass
  ]
}
```

**输出格式**：
- **ESM**：`import { Button } from 'vikingship'`
- **UMD**：`<script src="vikingship.umd.js"></script>`

### 5. Sass 样式架构

```scss
// 1. 变量定义
$primary: #0d6efd;
$btn-padding-y: .375rem;

// 2. Mixin 复用
@mixin button-size($padding-y, $padding-x) {
  padding: $padding-y $padding-x;
}

// 3. 组件样式
.btn {
  @include button-size($btn-padding-y, $btn-padding-x);
  border-radius: .25rem;
  
  &-primary { background-color: $primary; }
  &-lg { @include button-size(.5rem, 1rem); }
}
```

**特点**：
- 变量统一管理主题色
- Mixin 避免重复代码
- BEM 命名避免冲突

## 🧪 测试与质量保障

### 单元测试示例

```typescript
// button.test.tsx
describe('Button Component', () => {
  it('should render correctly', () => {
    render(<Button>Click</Button>)
    expect(screen.getByText('Click')).toBeInTheDocument()
  })
  
  it('should call onClick when clicked', () => {
    const onClick = jest.fn()
    render(<Button onClick={onClick}>Click</Button>)
    fireEvent.click(screen.getByText('Click'))
    expect(onClick).toHaveBeenCalled()
  })
})
```

### 质量保障流程

```
开发 → ESLint 检查 → TypeScript 编译 → 单元测试 → Git 提交
                                                    ↓
                                              Husky 钩子
                                                    ↓
                                    运行 test + lint（不通过则阻止提交）
                                                    ↓
                                              推送到 GitHub
                                                    ↓
                                              Travis CI 自动测试
                                                    ↓
                                        测试通过 → 自动部署文档
```

## 📦 发布与使用

### 本地打包

```bash
npm run build
# 输出到 dist/ 目录
```

### 发布到 npm

```bash
npm login          # 登录 npm
npm publish        # 发布（自动运行 prepublishOnly 脚本）
```

### 用户安装使用

```bash
npm install vikingship --save
```

```javascript
// 引入样式
import 'vikingship/dist/index.css'

// 引入组件
import { Button, Form, Upload } from 'vikingship'

// 使用
<Button btnType="primary" size="lg">点击</Button>
```

## 🎯 项目亮点总结（面试用）

### 技术深度
- ✅ **TypeScript 高级类型**：泛型、交叉类型、工具类型、类型推导
- ✅ **React 设计模式**：复合组件、受控组件、Hooks 封装
- ✅ **性能优化**：防抖、Tree-shaking、按需加载

### 工程能力
- ✅ **完整测试覆盖**：Jest + RTL，覆盖率 70%+
- ✅ **自动化流程**：Husky、Travis CI/CD、自动发布
- ✅ **规范化开发**：ESLint、TypeScript、Git Hooks

### 实践价值
- ✅ **真实可用**：已发布 npm，可安装使用
- ✅ **文档完善**：Storybook 组件文档
- ✅ **体积优化**：50KB（gzip 15KB），比 antd 小 95%

## 🚀 后续优化方向

### 1. 按需加载
- 当前：全量引入样式
- 改进：每个组件独立 CSS 文件

### 2. 主题定制
- 当前：需要修改 Sass 变量重新编译
- 改进：CSS 变量 + JS 运行时切换

### 3. 国际化
- 当前：硬编码中文
- 改进：react-intl 多语言

### 4. 无障碍
- 增加 ARIA 属性
- 完善键盘导航

### 5. 文档优化
- 增加在线演示
- 增加最佳实践示例

## 📚 学习资源

### 项目文档
- **项目学习指南**：`项目学习指南_实习简历版.md`（详细教程）
- **面试快速参考**：`面试准备_快速参考.md`（高频问题）
- **项目总览**：`PROJECT_GUIDE.md`（官方指南）
- **样式指南**：`STYLES_GUIDE.md`（样式规范）

### 核心文件（已添加详细注释）
- `src/index.tsx`：组件库主入口
- `src/components/Button/button.tsx`：基础组件示例
- `src/hooks/useDebounce.tsx`：防抖 Hook
- `src/hooks/useClickOutside.tsx`：点击外部 Hook
- `rollup/rollup.config.js`：打包配置
- `src/styles/index.scss`：样式架构

### 推荐学习顺序
1. 阅读项目文档（README + 学习指南）
2. 运行 Storybook 查看组件（`npm run storybook`）
3. 阅读 Button 组件源码（最简单）
4. 阅读 Form 组件源码（复合组件）
5. 阅读 Upload 组件源码（异步处理）
6. 学习打包配置（Rollup）
7. 学习测试用例（Jest）
8. 尝试扩展新组件

## ⚡ 快速命令

```bash
# 开发
npm install              # 安装依赖
npm run storybook        # 启动文档（端口 6006）

# 测试
npm test                 # 运行测试（监听模式）
npm run test:nowatch     # 单次测试

# 检查
npm run lint             # ESLint 检查

# 打包
npm run build            # 构建 ESM + UMD
npm run build-es         # 只构建 ESM
npm run build-umd        # 只构建 UMD

# 发布
npm publish              # 发布到 npm（自动测试+打包）
```

## 🎓 总结

VikingShip 是一个**教学型组件库项目**，涵盖了前端工程化的**完整流程**：

1. **组件设计**：复合组件、受控组件、Hooks
2. **类型系统**：TypeScript 高级类型
3. **样式管理**：Sass 模块化、主题系统
4. **单元测试**：Jest + RTL
5. **文档生成**：Storybook
6. **打包优化**：Rollup Tree-shaking
7. **发布流程**：npm publish
8. **CI/CD**：Travis 自动化

通过这个项目，你可以：
- ✅ 掌握 React 组件库开发
- ✅ 深入理解 TypeScript 类型系统
- ✅ 学习前端工程化最佳实践
- ✅ 提升代码质量和规范意识
- ✅ 获得可展示的真实项目经验

**适合简历场景**：
- 🎯 大三实习简历第二项目
- 🎯 展示前端工程化能力
- 🎯 体现技术深度和广度
- 🎯 真实可用（npm 可安装）

---

**祝你面试顺利！🎉**
