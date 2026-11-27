import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons'
import { App, Button, Drawer, Form, Input, InputNumber, Select, Space, Switch } from 'antd'
import { useState } from 'react'
import type { z } from 'zod'

export type FieldType = 'text' | 'textarea' | 'number' | 'select' | 'switch' | 'tags' | 'price-rules'

export interface FieldConfig {
  name: string
  label: string
  type: FieldType
  options?: Array<{ label: string; value: string }>
  placeholder?: string
  required?: boolean
}

export interface SchemaDrawerFormProps<T> {
  open: boolean
  title: string
  fields: FieldConfig[]
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
  initialValues?: Record<string, unknown>
  onSubmit: (values: T) => Promise<void>
  onClose: () => void
  width?: number
}

function renderControl(field: FieldConfig) {
  switch (field.type) {
    case 'textarea':
      return <Input.TextArea rows={3} placeholder={field.placeholder} />
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={field.placeholder} />
    case 'select':
      return <Select options={field.options} placeholder={field.placeholder} />
    case 'tags':
      return <Select mode="tags" tokenSeparators={[',', '，']} placeholder={field.placeholder ?? '输入后回车添加'} />
    case 'switch':
      return <Switch />
    default:
      return <Input placeholder={field.placeholder} />
  }
}

function PriceRulesField({ field }: { field: FieldConfig }) {
  return (
    <Form.Item label={field.label} required={field.required}>
      <Form.List name={field.name}>
        {(items, { add, remove }, { errors }) => (
          <>
            {items.map((item) => (
              <Space key={item.key} align="baseline" style={{ display: 'flex' }}>
                <Form.Item name={[item.name, 'count']} style={{ marginBottom: 8 }}>
                  <InputNumber min={1} addonAfter="人团" placeholder="人数" aria-label="成团人数" />
                </Form.Item>
                <Form.Item name={[item.name, 'price']} style={{ marginBottom: 8 }}>
                  <InputNumber min={0} addonAfter="元" placeholder="价格" aria-label="团购价格" />
                </Form.Item>
                <MinusCircleOutlined aria-label="删除阶梯" onClick={() => remove(item.name)} />
              </Space>
            ))}
            <Button type="dashed" block icon={<PlusOutlined />} onClick={() => add({ count: 1, price: 0 })}>
              新增阶梯
            </Button>
            <Form.ErrorList errors={errors} />
          </>
        )}
      </Form.List>
    </Form.Item>
  )
}

/** Generic create/edit drawer. Fields are declarative; the Zod schema is the single validator. */
export function SchemaDrawerForm<T>(props: SchemaDrawerFormProps<T>) {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)
  const { message } = App.useApp()

  const handleFinish = async (values: Record<string, unknown>) => {
    // Untouched fields are `undefined`; normalise so Zod reports the friendly min/length messages instead of "Required".
    const normalised: Record<string, unknown> = { ...values }
    for (const f of props.fields) {
      if (normalised[f.name] !== undefined) continue
      if (f.type === 'text' || f.type === 'textarea') normalised[f.name] = ''
      if (f.type === 'tags' || f.type === 'price-rules') normalised[f.name] = []
    }
    const parsed = props.schema.safeParse(normalised)
    if (!parsed.success) {
      form.setFields(parsed.error.issues.map((i) => ({ name: i.path, errors: [i.message] })))
      return
    }
    setSubmitting(true)
    try {
      await props.onSubmit(parsed.data)
    } catch (e) {
      message.error(e instanceof Error ? e.message : '提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Drawer
      open={props.open}
      title={props.title}
      width={props.width ?? 560}
      onClose={props.onClose}
      maskClosable={false}
      extra={
        <Space>
          <Button onClick={props.onClose}>取消</Button>
          <Button type="primary" loading={submitting} onClick={() => form.submit()}>
            提交
          </Button>
        </Space>
      }
    >
      {props.open && (
        <Form form={form} layout="vertical" initialValues={props.initialValues} onFinish={handleFinish}>
          {props.fields.map((f) =>
            f.type === 'price-rules' ? (
              <PriceRulesField key={f.name} field={f} />
            ) : (
              <Form.Item
                key={f.name}
                name={f.name}
                label={f.label}
                required={f.required}
                valuePropName={f.type === 'switch' ? 'checked' : 'value'}
              >
                {renderControl(f)}
              </Form.Item>
            ),
          )}
        </Form>
      )}
    </Drawer>
  )
}
