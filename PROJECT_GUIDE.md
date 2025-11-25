

## 二、项目结构总览

```
vikingship/
├── src/
│   ├── components/      # 所有核心 UI 组件（Button、Form、Menu、Tabs、Upload 等）
│   ├── hooks/           # 自定义 React Hooks（如 useDebounce、useClickOutside）
│   ├── styles/          # 全局样式、变量、动画、混入（Sass）
│   ├── index.tsx        # 组件库主入口
│   ├── setupTests.ts    # Jest 测试环境配置
│   └── typings.d.ts     # 类型声明
├── public/              # 静态资源和入口 HTML
├── rollup/              # 打包配置（ESM/UMD）
├── README.md            # 项目说明和使用方法
├── PROJECT_GUIDE.md     # 项目全方位入门指南（本文件）
├── package.json         # 依赖、脚本、元信息
├── tsconfig.json        # TypeScript 配置
├── tsconfig.build.json  # TypeScript 构建配置
└── ...                  # 其他辅助文件
```

---

## 三、技术栈与工具

- **React 18 + TypeScript**：主流前端开发框架与类型系统
- **Sass (SCSS)**：组件样式与全局样式管理
- **Storybook**：组件文档与交互演示
- **Jest + React Testing Library**：单元测试
- **Rollup**：组件库打包
- **ESLint**：代码规范检查
- **Husky**：Git 钩子，保证提交质量
- **CI/CD**：自动化集成与发布（如 Travis）

---

## 四、核心功能亮点

- 渐进式教学，涵盖组件开发、测试、文档、打包、发布全流程
- 组件库可单独使用或整体引入
- 支持文档自动生成和本地预览
- 单元测试覆盖，保证组件质量
- 支持 npm 发布，方便复用
- CI/CD 集成，自动化构建与发布

---

## 五、快速上手流程

### 1. 安装依赖
```powershell
npm install
```

### 2. 启动 Storybook 文档环境
```powershell
npm run storybook
```
访问 http://localhost:6006 查看所有组件的文档和演示。

### 3. 运行单元测试
```powershell
npm test
```

### 4. 打包组件库
```powershell
npm run build
```
生成可发布的 dist 目录。

### 5. 发布到 npm
```powershell
npm publish
```

---

## 六、组件使用示例

安装发布版组件库：
```powershell
npm install vikingship --save
```

在项目中引入：
```javascript
import 'vikingship/dist/index.css'
import { Button } from 'vikingship'

<Button btnType="primary">主要按钮</Button>
```

---

## 七、开发与扩展建议

- **新增组件**：在 src/components/ 下新建文件夹，参考现有组件结构（实现、样式、测试、文档、入口）。
- **新增 hooks**：在 src/hooks/ 下新建文件，导出自定义 hook。
- **样式扩展**：在 src/styles/ 下维护全局变量、动画、混入等。
- **测试扩展**：为每个组件编写对应的 *.test.tsx 文件，覆盖核心逻辑。
- **文档扩展**：为每个组件编写 *.stories.tsx，在 Storybook 中展示。

---

## 八、常见问题与解决

- **Windows 环境变量问题**：使用 cross-env 兼容 npm script。
- **依赖冲突**：安装依赖时加 --legacy-peer-deps。
- **缺失依赖**：根据报错补装缺失包（如 react-refresh）。
- **权限问题**：以管理员身份运行 PowerShell，或清理 npm 缓存。

---

## 九、推荐学习路径

1. 阅读 README.md 和 Storybook 文档，了解组件用法。
2. 浏览 src/components/ 目录，学习每个组件的实现、样式和测试。
3. 参考 rollup/ 配置，了解打包流程。
4. 结合 src/hooks/，学习自定义 Hook 的开发。
5. 通过 npm test 体验自动化测试。
6. 通过 npm run build 体验打包和发布流程。

---

## 十、进阶参考

- 组件库架构设计
- TypeScript 类型体操与泛型实践
- 前端自动化测试与覆盖率
- Storybook 高级用法与文档自动生成
- Rollup 打包优化与多格式输出
- CI/CD 流程集成与自动发布

---

如需进一步了解某个组件、hook 或打包/测试细节，请指定模块或文件，我可为你详细解读。
