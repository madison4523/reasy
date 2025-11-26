/**
 * Form 表单状态管理 Hook
 * 
 * What（是什么）：
 *   自定义 Hook，管理表单所有字段的状态、校验、提交等逻辑
 * 
 * Why（为什么需要）：
 *   - 表单需要统一管理多个字段的值、校验状态、错误信息
 *   - 支持异步校验（async-validator）
 *   - 支持自定义校验规则（函数形式）
 *   - 提供 getFieldValue、setFieldValue 等 API
 * 
 * How（核心实现）：
 *   1. useReducer 管理字段状态（fields）
 *   2. useState 管理表单状态（form）
 *   3. async-validator 进行字段校验
 *   4. 提供一系列操作方法（get、set、validate、reset）
 * 
 * 技术亮点（面试重点）：
 *   - useReducer 管理复杂状态
 *   - async-validator 异步校验
 *   - 自定义校验规则（支持引用其他字段）
 *   - lodash mapValues/each 工具函数
 */

import { useState, useReducer } from 'react'
import Schema, { RuleItem, ValidateError } from 'async-validator';
import mapValues from 'lodash-es/mapValues'
import each from 'lodash-es/each'

/**
 * 自定义校验规则函数类型
 * 
 * What：支持动态生成校验规则
 * Why：需要引用其他字段值（如密码确认）
 * 
 * 示例：
 * const confirmRule = ({ getFieldValue }) => ({
 *   validator: (rule, value) => {
 *     return value === getFieldValue('password')
 *   },
 *   message: '两次密码不一致'
 * })
 */
export type CustomRuleFunc = ({ getFieldValue }) => RuleItem

/**
 * 校验规则类型
 * 
 * 支持两种形式：
 * 1. RuleItem：静态规则对象 { required: true, message: '必填' }
 * 2. CustomRuleFunc：动态规则函数（可引用其他字段）
 */
export type CustomRule = RuleItem | CustomRuleFunc

/**
 * 单个字段的详细信息
 * 
 * What：存储字段的所有状态
 */
export interface FieldDetail {
  name: string;            // 字段名（如 'username'）
  value: string;           // 字段值
  rules: CustomRule[];     // 校验规则
  isValid: boolean;        // 是否校验通过
  errors: ValidateError[]; // 校验错误信息
}

/**
 * 所有字段的状态
 * 
 * 结构：{ username: FieldDetail, password: FieldDetail }
 */
export interface FieldsState {
  [key: string]: FieldDetail
}

/**
 * 校验错误类型（async-validator 返回）
 */
export interface ValidateErrorType extends Error {
  errors: ValidateError[];                     // 错误数组
  fields: Record<string, ValidateError[]>;     // 字段错误映射
}

/**
 * 表单整体状态
 * 
 * What：表单级别的状态（非字段级别）
 */
export interface FormState {
  isValid: boolean;                            // 表单是否全部校验通过
  isSubmitting: boolean;                       // 是否正在提交
  errors: Record<string, ValidateError[]>      // 所有字段的错误
}

/**
 * Reducer Action 类型
 * 
 * What：定义所有可能的状态更新操作
 * 
 * 三种操作：
 * - addField：添加新字段
 * - updateValue：更新字段值
 * - updateValidateResult：更新校验结果
 */
export interface FieldsAction {
  type: 'addField' | 'updateValue' | 'updateValidateResult';
  name: string;  // 字段名
  value: any;    // 具体值（根据 type 不同而不同）
}

/**
 * 字段状态 Reducer
 * 
 * What：管理所有字段状态的纯函数
 * Why：使用 Reducer 管理复杂状态更清晰、可测试
 * How：根据 action.type 返回新的 state
 * 
 * @param state - 当前字段状态
 * @param action - 操作对象
 * @returns 新的字段状态
 */
function fieldsReducer(state: FieldsState, action: FieldsAction): FieldsState {
  switch (action.type) {
    // 添加新字段（FormItem 挂载时）
    case 'addField':
      return {
        ...state,
        [action.name]: { ...action.value }  // action.value 是完整的 FieldDetail
      }

    // 更新字段值（用户输入时）
    case 'updateValue':
      return {
        ...state,
        [action.name]: {
          ...state[action.name],  // 保留其他属性
          value: action.value     // 只更新 value
        }
      }

    // 更新校验结果（校验完成后）
    case 'updateValidateResult':
      const { isValid, errors } = action.value
      return {
        ...state,
        [action.name]: {
          ...state[action.name],
          isValid,   // 更新校验状态
          errors     // 更新错误信息
        }
      }

    default:
      return state;
  }
}

/**
 * useStore - 表单状态管理 Hook
 * 
 * What：提供表单所有操作方法的自定义 Hook
 * Why：抽离表单逻辑，复用和测试更方便
 * How：useReducer + useState + async-validator
 * 
 * @param initialValues - 表单初始值 { username: 'admin' }
 * @returns 表单操作方法对象
 */
function useStore(initialValues?: Record<string, any>) {
  /**
   * form 状态：表单整体状态
   * 
   * Why 用 useState？
   * - 表单级别的状态较简单，不需要 Reducer
   */
  const [form, setForm] = useState<FormState>({
    isValid: true,      // 初始为有效
    isSubmitting: false, // 初始未提交
    errors: {}          // 初始无错误
  })

  /**
   * fields 状态：所有字段状态
   * 
   * Why 用 useReducer？
   * - 字段状态复杂（多个字段、多种操作）
   * - Reducer 更清晰、可预测
   * - 便于调试和测试
   */
  const [fields, dispatch] = useReducer(fieldsReducer, {})

  /**
   * 获取单个字段的值
   * 
   * @param key - 字段名
   * @returns 字段值
   * 
   * 使用场景：自定义校验规则中引用其他字段
   */
  const getFieldValue = (key: string) => {
    return fields[key] && fields[key].value
  }

  /**
   * 获取所有字段的值
   * 
   * @returns { username: 'admin', password: '123' }
   * 
   * How：lodash mapValues 转换对象
   * - 输入：{ username: FieldDetail, password: FieldDetail }
   * - 输出：{ username: 'admin', password: '123' }
   */
  const getFieldsValue = () => {
    return mapValues(fields, item => item.value)
  }

  /**
   * 设置单个字段的值
   * 
   * @param name - 字段名
   * @param value - 新值
   * 
   * How：dispatch updateValue action
   */
  const setFieldValue = (name: string, value: any) => {
    if (fields[name]) {
      dispatch({ type: 'updateValue', name, value })
    }
  }

  /**
   * 重置所有字段为初始值
   * 
   * How：遍历 initialValues，dispatch updateValue
   * 
   * Why 用 lodash each？
   * - 支持对象遍历（比 Object.keys 简洁）
   */
  const resetFields = () => {
    if (initialValues) {
      each(initialValues, (value, name) => {
        if (fields[name]) {
          dispatch({ type: 'updateValue', name, value })
        }
      })
    }
  }

  /**
   * 转换校验规则（核心）
   * 
   * What：将函数形式的规则转换为对象形式
   * Why：async-validator 只接受对象规则
   * How：判断是否为函数，是则调用并传入 getFieldValue
   * 
   * @param rules - 原始规则（可能包含函数）
   * @returns 转换后的规则（纯对象）
   * 
   * 示例：
   * 输入：[
   *   { required: true },
   *   ({ getFieldValue }) => ({ 
   *     validator: (rule, value) => value === getFieldValue('password') 
   *   })
   * ]
   * 输出：[
   *   { required: true },
   *   { validator: ... }  // 函数已执行
   * ]
   */
  const transfromRules = (rules: CustomRule[]) => {
    return rules.map(rule => {
      if (typeof rule === 'function') {
        // 函数规则：调用并传入 getFieldValue
        const calledRule = rule({ getFieldValue })
        return calledRule
      } else {
        // 对象规则：直接返回
        return rule
      }
    })
  }

  /**
   * 校验单个字段（核心方法）
   * 
   * What：校验指定字段，更新校验结果
   * Why：用户输入/失焦时触发
   * How：async-validator 异步校验
   * 
   * @param name - 要校验的字段名
   * 
   * 流程：
   * 1. 获取字段的 value 和 rules
   * 2. 转换规则（函数 -> 对象）
   * 3. 创建 Schema 实例
   * 4. await validator.validate() 校验
   * 5. try: 校验通过，isValid = true
   * 6. catch: 校验失败，提取 errors
   * 7. finally: dispatch 更新结果
   */
  const validateField = async (name: string) => {
    const { value, rules } = fields[name]
    const afterRules = transfromRules(rules)

    /**
     * 构建 Schema descriptor
     * 
     * What：async-validator 需要的格式
     * 格式：{ fieldName: [rule1, rule2] }
     */
    const descriptor = {
      [name]: afterRules
    }

    /**
     * 构建待校验值
     * 
     * 格式：{ fieldName: value }
     */
    const valueMap = {
      [name]: value
    }

    /**
     * 创建 Schema 实例
     * 
     * What：async-validator 的核心类
     * How：new Schema(descriptor)
     */
    const validator = new Schema(descriptor)

    let isValid = true
    let errors: ValidateError[] = []

    try {
      // 异步校验（返回 Promise）
      await validator.validate(valueMap)
      // 走到这里说明校验通过
    } catch (e) {
      // 校验失败
      isValid = false
      const err = e as any
      console.log('e', err.errors)
      console.log('fields', err.fields)
      errors = err.errors  // 提取错误信息
    } finally {
      // 无论成功失败，都更新状态
      console.log('errors', isValid)
      dispatch({ type: 'updateValidateResult', name, value: { isValid, errors } })
    }
  }

  /**
   * 校验所有字段（核心方法）
   * 
   * What：提交表单时校验所有字段
   * Why：确保所有字段都有效再提交
   * How：构建所有字段的 descriptor，一次性校验
   * 
   * @returns Promise<{ isValid, errors, values }>
   * 
   * 流程：
   * 1. 收集所有字段的值和规则
   * 2. 创建 Schema 实例
   * 3. 设置 isSubmitting = true
   * 4. await validator.validate()
   * 5. try: 全部通过，isValid = true
   * 6. catch: 有字段失败，遍历更新每个字段的状态
   * 7. finally: 设置 isSubmitting = false，返回结果
   */
  const validateAllFields = async () => {
    let isValid = true
    let errors: Record<string, ValidateError[]> = {}

    /**
     * 收集所有字段的值
     * 
     * How：lodash mapValues
     * 输入：{ username: FieldDetail, password: FieldDetail }
     * 输出：{ username: 'admin', password: '123' }
     */
    const valueMap = mapValues(fields, item => item.value)

    /**
     * 收集所有字段的规则
     * 
     * How：lodash mapValues + transfromRules
     * 输入：{ username: FieldDetail, password: FieldDetail }
     * 输出：{ username: [Rule], password: [Rule] }
     */
    const descriptor = mapValues(fields, item => transfromRules(item.rules))

    // 创建 Schema
    const validator = new Schema(descriptor)

    // 设置提交中状态
    setForm({ ...form, isSubmitting: true })

    try {
      // 一次性校验所有字段
      await validator.validate(valueMap)
      // 全部通过
    } catch (e) {
      // 有字段失败
      isValid = false
      const err = e as ValidateErrorType
      errors = err.fields  // 获取字段错误映射

      /**
       * 遍历所有字段，更新状态
       * 
       * Why 需要遍历？
       * - validator.validate() 只返回失败的字段
       * - 成功的字段也需要更新状态（清空旧错误）
       */
      each(fields, (value, name) => {
        // 情况1：字段有错误
        if (errors[name]) {
          const itemErrors = errors[name]
          dispatch({
            type: 'updateValidateResult',
            name,
            value: { isValid: false, errors: itemErrors }
          })
        }
        // 情况2：字段有规则但无错误（校验通过）
        else if (value.rules.length > 0 && !errors[name]) {
          dispatch({
            type: 'updateValidateResult',
            name,
            value: { isValid: true, errors: [] }
          })
        }
      })
    } finally {
      // 设置最终状态
      setForm({ ...form, isSubmitting: false, isValid, errors })

      // 返回校验结果
      return {
        isValid,   // 是否全部通过
        errors,    // 错误信息
        values: valueMap  // 所有字段的值
      }
    }
  }

  /**
   * 返回所有操作方法
   * 
   * Why 这样设计？
   * - 类似 useState 的返回值
   * - Form 组件通过 Context 传递这些方法
   * - FormItem 组件通过 Context 调用这些方法
   */
  return {
    fields,              // 字段状态
    dispatch,            // Reducer dispatch
    form,                // 表单状态
    validateField,       // 校验单个字段
    getFieldValue,       // 获取单个字段值
    validateAllFields,   // 校验所有字段
    getFieldsValue,      // 获取所有字段值
    setFieldValue,       // 设置字段值
    resetFields,         // 重置表单
  }
}

export default useStore

/**
 * 使用示例：
 * 
 * ```tsx
 * // 在 Form 组件中使用
 * const Form = (props) => {
 *   const { form, fields, dispatch, validateAllFields, ...rest } = useStore(initialValues)
 *   
 *   const handleSubmit = async (e) => {
 *     e.preventDefault()
 *     const { isValid, errors, values } = await validateAllFields()
 *     if (isValid) {
 *       onFinish(values)  // 提交成功
 *     } else {
 *       onFinishFailed(values, errors)  // 提交失败
 *     }
 *   }
 *   
 *   return (
 *     <FormContext.Provider value={{ dispatch, fields, validateField, ... }}>
 *       <form onSubmit={handleSubmit}>
 *         {children}
 *       </form>
 *     </FormContext.Provider>
 *   )
 * }
 * 
 * // 校验规则示例
 * <FormItem 
 *   name="password" 
 *   rules={[
 *     { required: true, message: '请输入密码' },
 *     { min: 6, message: '密码至少6位' }
 *   ]}
 * />
 * 
 * <FormItem 
 *   name="confirmPassword"
 *   rules={[
 *     { required: true, message: '请确认密码' },
 *     ({ getFieldValue }) => ({
 *       validator: (rule, value) => {
 *         return value === getFieldValue('password')
 *       },
 *       message: '两次密码不一致'
 *     })
 *   ]}
 * />
 * ```
 * 
 * 面试常见问题：
 * 
 * Q1：为什么用 useReducer 而不是 useState？
 * A：字段状态复杂（多个字段、多种操作），Reducer 更清晰、可预测、易于测试
 * 
 * Q2：async-validator 的原理？
 * A：定义 Schema（字段规则），调用 validate() 异步校验，失败时抛出错误
 * 
 * Q3：为什么需要 transfromRules？
 * A：支持函数形式的规则（可引用其他字段值，如密码确认），需转换为对象
 * 
 * Q4：validateAllFields 为什么要遍历所有字段？
 * A：validator.validate() 只返回失败字段，成功字段也需要清空旧错误
 * 
 * Q5：如何实现密码确认校验？
 * A：使用函数规则 ({ getFieldValue }) => ({ validator: ... })，引用 password 字段
 */