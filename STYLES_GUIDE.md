# Styles 目录详解与使用指南

该文档详细说明 `src/styles/` 目录中的文件、变量、mixin、动画、引入关系和使用示例，帮助你快速掌握样式体系并能扩展或定制样式。

目录：
- `_variables.scss`：主题色、字体、间距、控件尺寸等可配置的全局 Sass 变量（均使用 `!default`，便于覆盖）。
- `_reboot.scss`：全局重置与基础元素样式（类似 Normalize + 基本排版/表单/表格规则）。
- `_mixin.scss`：通用 mixin（按钮尺寸/样式、告警样式、边角 helper、缩放动画等）。
- `_animation.scss`：通过包含 `zoom-animation` mixin 生成的一组过渡类（供 Transition/动画使用）。
- `index.scss`：样式汇总入口，按顺序 import 以上文件并引入每个组件的 `style` 文件生成最终样式表。

---

## 一、总体设计原则

- 变量驱动（`_variables.scss`）：大量使用 `$var: value !default;`，允许在编译时通过预先设置变量来覆盖主题色、按钮尺寸、边距等。
- 组件样式按组件模块化（`src/components/<Component>/style.scss`），在 `index.scss` 中统一导入，方便打包输出单一 `index.css`。
- 使用 mixin 复用样式逻辑（如按钮的 `button-style`、`button-size`），避免重复。
- 基础重置（`_reboot.scss`）保证跨浏览器的一致性，同时提供 typographic scale。
- 动画集中定义（`_animation.scss`），通过 mixin 生成命名的 enter/exit 类以配合 `react-transition-group` 或 CSS 类控制。

---

## 二、逐文件说明（含关键片段）

### 1) `_variables.scss`
用途：定义全局变量 —— 颜色、字体、间距、边框、控件尺寸、组件专用变量（按钮、输入、菜单等）。

关键点：
- 使用 `!default`，意味着你可以在导入 `index.scss` 之前先声明某些变量来自定义主题：

示例：覆盖 `$primary` 颜色（开发时直接修改或在自定义 scss 中覆盖）：

```scss
// custom-theme.scss (你的自定义入口)
$primary: #ff6600; // 覆盖默认主题色
@import "path/to/vikingship/src/styles/index.scss";
```

- 变量分类：
  - 颜色调色板：`$blue, $red, $green, ...`，以及 `$primary, $secondary, ...`。
  - 字体与字号：`$font-family-base`, `$font-size-base`, `$h1-font-size` 等。
  - 间距与间隔：`$spacer`, `$paragraph-margin-bottom`。
  - 按钮/Input/菜单等组件专属变量：`$btn-padding-x`, `$input-border-color`, `$menu-box-shadow` 等。

为何重要：覆盖这些变量可以做主题化定制（比如浅色/深色主题或品牌色替换）而不改动组件样式文件。


### 2) `_reboot.scss`
用途：页面级的基础样式和元素重置，基于 Normalize.css 风格但做了裁剪与增强。

包含内容示例：
- 全局 `box-sizing: border-box`。
- `body` 的默认字体/背景/行高等由变量驱动（`$body-bg`, `$body-color` 等）。
- 标题、段落、列表、表格、表单元素（`input`、`button`）的默认样式与兼容性修复。
- 对 `a` 的默认行为（颜色/hover）使用 `$link-color` 等变量。

作用与注意点：
- 该文件确保组件在同一基础样式下渲染一致。
- 不要在组件样式里覆盖基础重置里应当全局一致的规则，避免产生不必要的冲突。


### 3) `_mixin.scss`
用途：存放可复用的 Sass mixins，减少代码重复并保持行为一致。

主要 mixin：
- `button-size($padding-y, $padding-x, $font-size, $border-raduis)`
  - 用于统一按钮在不同尺寸上的 padding、字号与圆角。
  - 示例使用：`@include button-size($btn-padding-y, $btn-padding-x, $btn-font-size, $btn-border-radius);`

- `button-style($background, $border, $color, $hover-background, $hover-border, $hover-color)`
  - 为按钮提供一套颜色/hover/focus/disabled 状态的样式。
  - 示例：为 primary 按钮生成样式。

- `alert-style($background, $border, $color)`
  - 为 Alert 组件提供统一的背景/边框/前景色处理。

- `zoom-animation(...)`
  - 生成 `.zoom-in-<direction>-enter` / `-enter-active` / `-exit` / `-exit-active` 等类，方便与 `react-transition-group` 一起使用，统一动画时长与缓动。

- 若要新增通用工具类或 mixin，请放在这里并在组件样式中 `@include` 使用。


### 4) `_animation.scss`
用途：集中引用 `zoom-animation` mixin 并为常用方向生成具体类（top/left/right/bottom）。

文件示例说明：
```scss
@include zoom-animation('top', scaleY(0), scaleY(1), center top);
@include zoom-animation('left', scale(.45, .45), scale(1, 1), top left);
@include zoom-animation('right', scale(.45, .45), scale(1, 1), top right);
@include zoom-animation('bottom', scaleY(0), scaleY(1), center bottom);
```
生成的类可以直接在组件中作为 `className` 传给 `CSSTransition` 或手动切换。例如：
- `zoom-in-top-enter`, `zoom-in-top-enter-active` 等。


### 5) `index.scss`
用途：样式入口，负责按顺序引入变量、重置、mixin、动画，然后再导入每个组件的 `style` 文件。

加载顺序非常关键：先 `variables`（可被覆盖），再 `reboot`（基础样式），接着 `mixin` 与 `animation`，最后组件样式。

组件样式路径示例（已在 `index.scss` 中按组件列出）：
- `../components/Button/style`
- `../components/Alert/style`
- ... （其他组件）

这意味着构建脚本会把 `index.scss` 编译为一个完整的 `index.css`（项目 `package.json` 中有脚本 `npm run build-css`：

```powershell
npm run build-css
# 实际运行的是 node-sass ./src/styles/index.scss ./dist/index.css
```

---

## 三、如何在开发中定制主题

关键点：因为变量使用 `!default`，我们可以在导入 `index.scss` 之前先声明自己的变量来覆盖默认值。

示例步骤（本地开发）：
1. 新建 `custom-theme.scss`：
```scss
// custom-theme.scss
$primary: #ff6600; // 覆盖 primary 颜色
$font-size-base: 16px; // 覆盖根字号
@import "./src/styles/index.scss"; // 导入库的样式入口
```
2. 用 `node-sass` 或构建工具将 `custom-theme.scss` 编译为 CSS 并在项目中引用，或在开发环境直接 `sass` 编译并引用生成的 CSS。

注意：如果你以 NPM 包的形式消费 `vikingship`（如 `npm install vikingship`），通常会直接引用预编译的 `dist/index.css`，这时变量覆盖需要你采用源代码构建或提供主题化入口（即上述 `custom-theme.scss`）。


## 四、在组件中如何使用 mixin（示例）

以按钮为例（伪代码）：

```scss
// components/Button/style.scss
.btn {
  @include button-size($btn-padding-y, $btn-padding-x, $btn-font-size, $btn-border-radius);
  @include button-style($primary, $primary, $white);
  transition: $btn-transition;
}

.btn--lg {
  @include button-size($btn-padding-y-lg, $btn-padding-x-lg, $btn-font-size-lg, $btn-border-radius-lg);
}
```

在 TSX 中保持 class 名与样式对应（项目中使用 `classNames` 动态切换类名）。


## 五、动画使用示例

`zoom-animation` 生成的类通常配合 `react-transition-group` 使用：

```tsx
<CSSTransition
  in={open}
  timeout={300}
  classNames="zoom-in-top"
  unmountOnExit
>
  <div className="popup">内容</div>
</CSSTransition>
```

对应的 CSS 类由 `_animation.scss` 和 `_mixin.scss` 中的 mixin 生成（`-enter`、`-enter-active`、`-exit`、`-exit-active`）。


## 六、约定与最佳实践

- 全局变量优先通过 `_variables.scss` 管理；不要在组件中写死颜色/尺寸。
- 所有组件样式放在 `src/components/<Name>/style.scss` 并通过 `index.scss` 导入。
- 新增 mixin 或工具类时，放到 `_mixin.scss`，并写注释说明参数含义。
- 对于需要 theme 覆盖的用户场景，提供一个 `custom-theme.scss` 示例，让用户在导入库样式前先定义变量。
- 使用 `@extend` 时优先考虑占位选择器（`%placeholder`），避免选择器泛滥。


## 七、构建与发布相关

- 生成 CSS：
```powershell
npm run build-css
# 该脚本实际执行： node-sass ./src/styles/index.scss ./dist/index.css
```
- 打包时 `npm run build` 会在打包流程中包含 `build-css`（请检查 package.json 是否包含该步骤）。


## 八、排错与常见问题

- 如果变量覆盖不起作用：确认你覆盖变量的文件在 `index.scss` 之前被导入（Sass 变量必须在使用前定义）。
- 如果 mixin 找不到：检查 `@import "mixin";` 是否正确且路径无误。
- 动画类不存在：确保 `_animation.scss` 中的 `@include zoom-animation(...)` 已被导入并编译。
- 生产环境中通常使用预编译的 `dist/index.css`，如果需要主题化，建议维护一个自定义构建脚本来编译 `custom-theme.scss`。

---

如果你希望，我可以：
- 为你生成一个 `custom-theme.scss` 示例文件并演示如何本地编译；
- 或者为某个具体组件（比如 `Button`）生成更详细的样式剖析与示例代码；
- 将本指南保存到仓库（已保存为 `STYLES_GUIDE.md`）。

需要进一步操作哪一项？