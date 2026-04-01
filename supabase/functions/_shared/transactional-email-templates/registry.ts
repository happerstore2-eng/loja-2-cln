/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as orderConfirmation } from './order-confirmation.tsx'
import { template as orderProcessing } from './order-processing.tsx'
import { template as orderQualityCheck } from './order-quality-check.tsx'
import { template as orderShipped } from './order-shipped.tsx'
import { template as orderInTransit } from './order-in-transit.tsx'
import { template as orderCustomsCleared } from './order-customs-cleared.tsx'
import { template as orderOutForDelivery } from './order-out-for-delivery.tsx'
import { template as orderDelivered } from './order-delivered.tsx'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'order-confirmation': orderConfirmation,
  'order-processing': orderProcessing,
  'order-quality-check': orderQualityCheck,
  'order-shipped': orderShipped,
  'order-in-transit': orderInTransit,
  'order-customs-cleared': orderCustomsCleared,
  'order-out-for-delivery': orderOutForDelivery,
  'order-delivered': orderDelivered,
}
