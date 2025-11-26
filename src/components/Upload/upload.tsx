/**
 * Upload 文件上传组件
 * 
 * What（是什么）：
 *   支持点击上传、拖拽上传、多文件、进度显示、文件校验的完整上传组件
 * 
 * Why（为什么重要）：
 *   文件上传是常见需求，涉及：
 *   - 异步处理（FormData + axios）
 *   - 进度监听（onUploadProgress）
 *   - 状态管理（ready/uploading/success/error）
 *   - 用户体验（拖拽、进度条、删除）
 * 
 * How（核心实现）：
 *   1. 隐藏的 <input type="file">，点击 children 触发选择
 *   2. FormData 封装文件，axios 发送
 *   3. onUploadProgress 监听进度，更新状态
 *   4. 支持 beforeUpload 钩子（校验文件大小/格式）
 *   5. 支持拖拽上传（Dragger 组件）
 * 
 * 技术亮点（面试重点）：
 *   - FormData 文件上传原理
 *   - axios 进度监听
 *   - Promise 处理异步校验
 *   - uid 唯一标识管理多文件
 *   - 拖拽事件处理（dragover、drop）
 */

import React, { FC, useRef, ChangeEvent, useState } from 'react'
import axios from 'axios'
import UploadList from './uploadList'
import Dragger from './dragger'

/**
 * 文件上传状态类型
 * 
 * Why 需要状态？
 * - ready：文件已选择，准备上传
 * - uploading：正在上传（显示进度条）
 * - success：上传成功（显示成功图标）
 * - error：上传失败（显示错误提示）
 */
export type UploadFileStatus = 'ready' | 'uploading' | 'success' | 'error'

/**
 * 文件对象接口
 * 
 * What：封装了上传文件的所有信息
 * Why：需要跟踪每个文件的状态、进度、响应等
 */
export interface UploadFile {
  uid: string;              // 唯一标识（用于多文件管理）
  size: number;             // 文件大小（字节）
  name: string;             // 文件名
  status?: UploadFileStatus; // 上传状态
  percent: number;          // 上传进度（0-100）
  raw?: File;               // 原始 File 对象
  response?: any;           // 服务器响应数据
  error?: any;              // 错误信息
}

/**
 * Upload 组件 Props
 * 
 * 设计思路：
 * 1. 必选参数：action（上传地址）
 * 2. 钩子函数：beforeUpload、onProgress、onSuccess、onError、onChange
 * 3. 配置项：headers、data、accept、multiple、drag
 */
export interface UploadProps {
  /**必选参数, 上传的地址 */
  action: string;
  /**上传的文件列表,*/
  defaultFileList?: UploadFile[];
  /**上传文件之前的钩子，参数为上传的文件，若返回 false 或者 Promise 则停止上传。 */
  beforeUpload?: (file: File) => boolean | Promise<File>;
  /**文件上传时的钩子 */
  onProgress?: (percentage: number, file: UploadFile) => void;
  /**文件上传成功时的钩子 */
  onSuccess?: (data: any, file: UploadFile) => void;
  /**文件上传失败时的钩子 */
  onError?: (err: any, file: UploadFile) => void;
  /**文件状态改变时的钩子，上传成功或者失败时都会被调用	 */
  onChange?: (file: UploadFile) => void;
  /**文件列表移除文件时的钩子 */
  onRemove?: (file: UploadFile) => void;
  /**设置上传的请求头部 */
  headers?: { [key: string]: any };
  /**上传的文件字段名 */
  name?: string;
  /**上传时附带的额外参数 */
  data?: { [key: string]: any };
  /**支持发送 cookie 凭证信息 */
  withCredentials?: boolean;
  /**可选参数, 接受上传的文件类型 */
  accept?: string;
  /**是否支持多选文件 */
  multiple?: boolean;
  /**是否支持拖拽上传 */
  drag?: boolean;
  children?: React.ReactNode
}

/**
 * 通过点击或者拖拽上传文件
 * ### 引用方法
 * 
 * ~~~js
 * import { Upload } from 'vikingship'
 * ~~~
 */
export const Upload: FC<UploadProps> = (props) => {
  // === 解构 props ===
  const {
    action,              // 上传地址
    defaultFileList,     // 默认文件列表
    beforeUpload,        // 上传前校验钩子
    onProgress,          // 进度回调
    onSuccess,           // 成功回调
    onError,             // 失败回调
    onChange,            // 状态变化回调
    onRemove,            // 删除回调
    name,                // 文件字段名（默认 'file'）
    headers,             // 请求头
    data,                // 额外参数
    withCredentials,     // 是否携带 cookie
    accept,              // 接受的文件类型（如 'image/*'）
    multiple,            // 是否多选
    children,            // 自定义上传按钮
    drag,                // 是否支持拖拽
  } = props

  /**
   * 文件输入框引用
   * 
   * Why 使用 ref？
   * - <input type="file"> 隐藏，通过 ref 触发点击
   * - 上传完成后清空 value，支持重复上传同一文件
   */
  const fileInput = useRef<HTMLInputElement>(null)

  /**
   * 文件列表状态
   * 
   * Why 需要状态？
   * - 显示上传列表（文件名、进度、状态）
   * - 支持删除文件
   * - 更新上传进度
   */
  const [fileList, setFileList] = useState<UploadFile[]>(defaultFileList || [])

  /**
   * 更新文件列表中某个文件的信息
   * 
   * @param updateFile - 要更新的文件
   * @param updateObj - 更新的属性（如 percent、status）
   * 
   * Why 这样设计？
   * - 不可变更新（prevList.map）
   * - 只更新匹配 uid 的文件
   * - 保持其他文件不变
   */
  const updateFileList = (updateFile: UploadFile, updateObj: Partial<UploadFile>) => {
    setFileList(prevList => {
      return prevList.map(file => {
        if (file.uid === updateFile.uid) {
          return { ...file, ...updateObj } // 合并更新
        } else {
          return file // 保持不变
        }
      })
    })
  }

  /**
   * 点击上传按钮事件
   * 
   * How：触发隐藏的 <input> 点击
   * Why：用户看到的是自定义按钮，实际触发的是原生 input
   */
  const handleClick = () => {
    if (fileInput.current) {
      fileInput.current.click()
    }
  }

  /**
   * 文件选择事件
   * 
   * @param e - change 事件对象
   * 
   * How：
   * 1. 获取选中的文件（e.target.files）
   * 2. 调用 uploadFiles 上传
   * 3. 清空 input.value，支持重复选择同一文件
   */
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) {
      return
    }
    uploadFiles(files)
    // 清空 value，否则选择相同文件不会触发 change
    if (fileInput.current) {
      fileInput.current.value = ''
    }
  }

  /**
   * 删除文件
   * 
   * @param file - 要删除的文件
   * 
   * How：filter 过滤掉指定 uid 的文件
   */
  const handleRemove = (file: UploadFile) => {
    setFileList((prevList) => {
      return prevList.filter(item => item.uid !== file.uid)
    })
    if (onRemove) {
      onRemove(file)
    }
  }

  /**
   * 上传文件列表
   * 
   * @param files - FileList 对象（原生 API）
   * @param test - 测试标记
   * 
   * How：
   * 1. FileList 转数组（Array.from）
   * 2. 遍历每个文件
   * 3. 执行 beforeUpload 校验（如果有）
   * 4. 校验通过后调用 post 上传
   * 
   * Why 支持 Promise？
   * - 异步校验（如检查文件 MD5 是否重复）
   * - 文件压缩/转换
   */
  const uploadFiles = (files: FileList, test?: boolean) => {
    let postFiles = Array.from(files)
    if (test) {
      console.log('drag', postFiles[0])
    }
    postFiles.forEach(file => {
      if (!beforeUpload) {
        // 没有校验，直接上传
        post(file)
      } else {
        const result = beforeUpload(file)
        if (result && result instanceof Promise) {
          // Promise 校验（异步）
          result.then(processedFile => {
            post(processedFile)
          })
        } else if (result !== false) {
          // 同步校验通过
          post(file)
        }
        // result === false：校验不通过，不上传
      }
    })
  }

  /**
   * 上传单个文件（核心方法）
   * 
   * @param file - 原生 File 对象
   * 
   * How（完整流程）：
   * 1. 创建 UploadFile 对象，添加到文件列表
   * 2. FormData 封装文件和额外参数
   * 3. axios.post 发送请求
   * 4. onUploadProgress 监听进度，更新状态
   * 5. then/catch 处理成功/失败
   * 
   * 技术要点（面试重点）：
   * - FormData：浏览器原生 API，用于上传文件
   * - axios onUploadProgress：监听上传进度
   * - Math.round((e.loaded * 100) / e.total)：计算百分比
   * - multipart/form-data：文件上传必须的 Content-Type
   */
  const post = (file: File) => {
    // 1. 创建文件对象
    let _file: UploadFile = {
      uid: Date.now() + 'upload-file',  // 唯一 ID（时间戳 + 后缀）
      status: 'ready',                  // 初始状态
      name: file.name,                  // 文件名
      size: file.size,                  // 文件大小
      percent: 0,                       // 初始进度 0%
      raw: file                         // 保存原始 File 对象
    }

    // 2. 添加到文件列表（显示在界面上）
    setFileList(prevList => {
      return [_file, ...prevList] // 新文件放在最前面
    })

    /**
     * 3. 创建 FormData 对象
     * 
     * What：FormData 是浏览器原生 API，用于构建表单数据
     * Why：文件上传必须用 multipart/form-data 格式
     * How：
     * - formData.append('file', file)：添加文件
     * - formData.append('key', value)：添加额外参数
     */
    const formData = new FormData()
    formData.append(name || 'file', file)

    // 添加额外参数（如用户 ID、文件夹路径等）
    if (data) {
      Object.keys(data).forEach(key => {
        formData.append(key, data[key])
      })
    }

    /**
     * 4. 发送 axios 请求
     * 
     * Why 用 axios？
     * - 支持 onUploadProgress（原生 fetch 不支持）
     * - 自动转换 JSON
     * - 拦截器、取消请求等高级功能
     */
    axios.post(action, formData, {
      headers: {
        ...headers,
        'Content-Type': 'multipart/form-data' // 文件上传必须
      },
      withCredentials, // 是否携带 cookie

      /**
       * 上传进度监听（核心）
       * 
       * @param e - ProgressEvent 对象
       * @param e.loaded - 已上传字节数
       * @param e.total - 总字节数
       * 
       * How：
       * 1. 计算百分比：(loaded / total) * 100
       * 2. Math.round 四舍五入
       * 3. 更新文件状态和进度
       * 4. 调用 onProgress 回调（用户可自定义进度显示）
       * 
       * Why percentage < 100？
       * - 100% 在 then 回调中设置（确保上传完成）
       * - 避免进度条到 100% 但服务器还在处理
       */
      onUploadProgress: (e) => {
        let percentage = Math.round((e.loaded * 100) / e.total) || 0;
        if (percentage < 100) {
          // 更新文件列表中的进度
          updateFileList(_file, { percent: percentage, status: 'uploading' })

          // 更新本地变量（用于回调）
          _file.status = 'uploading'
          _file.percent = percentage

          // 调用用户回调
          if (onProgress) {
            onProgress(percentage, _file)
          }
        }
      }
    })
      /**
       * 上传成功
       * 
       * @param resp - axios 响应对象
       * @param resp.data - 服务器返回的数据
       */
      .then(resp => {
        // 更新状态为成功
        updateFileList(_file, { status: 'success', response: resp.data })
        _file.status = 'success'
        _file.response = resp.data

        // 调用成功回调
        if (onSuccess) {
          onSuccess(resp.data, _file)
        }

        // 调用状态变化回调
        if (onChange) {
          onChange(_file)
        }
      })
      /**
       * 上传失败
       * 
       * @param err - 错误对象
       */
      .catch(err => {
        // 更新状态为失败
        updateFileList(_file, { status: 'error', error: err })
        _file.status = 'error'
        _file.error = err

        // 调用失败回调
        if (onError) {
          onError(err, _file)
        }

        // 调用状态变化回调
        if (onChange) {
          onChange(_file)
        }
      })
  }

  /**
   * 渲染组件
   * 
   * 结构：
   * <div>
   *   <div onClick={handleClick}>    // 上传按钮区域
   *     {drag ? <Dragger> : children} // 拖拽或普通模式
   *     <input type="file" />         // 隐藏的文件输入框
   *   </div>
   *   <UploadList />                  // 文件列表
   * </div>
   */
  return (
    <div
      className="viking-upload-component"
    >
      {/* 上传按钮区域 */}
      <div className="viking-upload-input"
        style={{ display: 'inline-block' }}
        onClick={handleClick}>
        {/* 拖拽模式或普通模式 */}
        {drag ?
          <Dragger onFile={(files) => { uploadFiles(files, true) }}>
            {children}
          </Dragger> :
          children
        }
        {/* 隐藏的文件输入框 */}
        <input
          className="viking-file-input"
          style={{ display: 'none' }}
          ref={fileInput}
          onChange={handleFileChange}
          type="file"
          accept={accept}       // 限制文件类型（如 'image/*'）
          multiple={multiple}   // 是否多选
        />
      </div>

      {/* 文件列表 */}
      <UploadList
        fileList={fileList}
        onRemove={handleRemove}
      />
    </div>
  )
}

Upload.defaultProps = {
  name: 'file' // 默认字段名
}

export default Upload;

/**
 * 使用示例：
 * 
 * ```tsx
 * // 1. 基础用法
 * <Upload action="https://api.example.com/upload">
 *   <Button>点击上传</Button>
 * </Upload>
 * 
 * // 2. 文件校验
 * <Upload 
 *   action="/upload"
 *   beforeUpload={(file) => {
 *     if (file.size > 1024 * 1024) {
 *       alert('文件不能超过 1MB')
 *       return false // 阻止上传
 *     }
 *     return true
 *   }}
 * >
 *   <Button>上传图片</Button>
 * </Upload>
 * 
 * // 3. 拖拽上传 + 进度监听
 * <Upload 
 *   action="/upload"
 *   drag
 *   onProgress={(percent, file) => {
 *     console.log(`${file.name} 上传进度：${percent}%`)
 *   }}
 *   onSuccess={(data, file) => {
 *     console.log('上传成功', data)
 *   }}
 * >
 *   <p>拖拽文件到此处</p>
 * </Upload>
 * 
 * // 4. 自定义请求头 + 额外参数
 * <Upload 
 *   action="/upload"
 *   headers={{ Authorization: 'Bearer token' }}
 *   data={{ userId: 123, folder: 'avatar' }}
 * >
 *   <Button>上传头像</Button>
 * </Upload>
 * ```
 * 
 * 面试常见问题：
 * 
 * Q1：文件上传的原理？
 * A：使用 FormData API 封装文件，通过 multipart/form-data 格式发送 POST 请求
 * 
 * Q2：如何实现上传进度？
 * A：axios 的 onUploadProgress 回调，通过 e.loaded / e.total 计算百分比
 * 
 * Q3：如何限制文件大小和类型？
 * A：beforeUpload 钩子中校验 file.size 和 file.type，返回 false 阻止上传
 * 
 * Q4：拖拽上传的原理？
 * A：监听 dragover 和 drop 事件，event.dataTransfer.files 获取文件
 * 
 * Q5：如何支持多文件上传？
 * A：<input multiple> + FileList 转数组 + forEach 逐个上传
 */