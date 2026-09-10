/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'
import { Body, Container, Head, Heading, Html, Img, Preview, Text, Section, Hr, Button } from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'Panthari'
const LOGO_URL = 'https://qxbdvukdezmcsonsstre.supabase.co/storage/v1/object/public/email-assets/logo-black.png'

const SHOP_URL = 'https://panthari-oficial.com/home'

interface OrderConfirmationProps {
  orderNumber?: string
  customerName?: string
  items?: Array<{ name: string; variant?: string; quantity: number; price: string; image?: string }>
  total?: string
  currency?: string
  trackingUrl?: string
}

const OrderConfirmationEmail = ({ orderNumber = 'PTH-00000', customerName, items = [], total = '0.00', currency = 'USD', trackingUrl }: OrderConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Order {orderNumber} confirmed — Panthari</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img src={LOGO_URL} alt="Panthari" width="160" height="auto" style={logo} />
        <Heading style={h1}>Order Confirmed! 🎉</Heading>
        <Text style={text}>{customerName ? `Hey ${customerName},` : 'Hey there,'}</Text>
        <Text style={text}>Your order <strong>{orderNumber}</strong> has been received! We're getting it ready and will keep you updated at every step.</Text>
        
        <Section style={itemsSection}>
          <Text style={sectionTitle}>ORDER ITEMS</Text>
          {items.map((item, i) => (
            <Section key={i} style={itemRow}>
              {item.image && (
                <Img src={item.image} alt={item.name} width="120" height="auto" style={itemImage} />
              )}
              <Text style={itemName}>{item.name}{item.variant ? ` — ${item.variant}` : ''}</Text>
              <Text style={itemDetail}>Qty: {item.quantity} · {currency} {item.price}</Text>
            </Section>
          ))}
          <Hr style={divider} />
          <Text style={totalText}>Total: {currency} {total}</Text>
        </Section>

        {trackingUrl && <Button style={button} href={trackingUrl}>Track Order</Button>}
        
        <Text style={text}>Next up: your order will be inspected and prepared for shipping. We'll send you an update as soon as it's on its way!</Text>

        <Section style={ctaSection}>
          <Button style={button} href={SHOP_URL}>Browse More Bags</Button>
        </Section>

        <Text style={footer}>Team Panthari · pantharisports.com</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: OrderConfirmationEmail,
  subject: (data: Record<string, any>) => `Order ${data.orderNumber || ''} confirmed — Panthari`,
  displayName: 'Order confirmation',
  previewData: {
    orderNumber: 'PTH-29481',
    customerName: 'John',
    items: [
      { name: 'Chanel 25 Mini - Black', quantity: 1, price: '249.00', image: 'https://panthari-oficial.com/__l5e/assets-v1/c9968419-487a-4921-933a-31343f9b1d7d/chanel25mini-black-nobg.png' },
    ],
    total: '249.00',
    currency: 'USD',
    trackingUrl: 'https://pantharisports.com/tracking?order=PTH-29481',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: "'Inter', Arial, sans-serif" }
const container = { padding: '40px 25px' }
const logo = { margin: '0 0 30px' }
const h1 = { fontSize: '20px', fontWeight: 'bold' as const, color: '#000000', margin: '0 0 20px' }
const text = { fontSize: '14px', color: '#55575d', lineHeight: '1.6', margin: '0 0 20px' }
const sectionTitle = { fontSize: '11px', fontWeight: 'bold' as const, color: '#000000', letterSpacing: '2px', margin: '0 0 12px', textTransform: 'uppercase' as const }
const itemsSection = { backgroundColor: '#f9f9f9', borderRadius: '12px', padding: '20px', margin: '0 0 25px' }
const itemRow = { margin: '0 0 10px' }
const itemImage = { display: 'block', margin: '0 0 10px', borderRadius: '8px', backgroundColor: '#ffffff' }
const ctaSection = { margin: '10px 0 0' }
const itemName = { fontSize: '14px', fontWeight: '600' as const, color: '#000000', margin: '0 0 2px' }
const itemDetail = { fontSize: '12px', color: '#888888', margin: '0' }
const divider = { borderColor: '#e5e5e5', margin: '15px 0' }
const totalText = { fontSize: '16px', fontWeight: 'bold' as const, color: '#000000', margin: '0', textAlign: 'right' as const }
const button = { backgroundColor: '#000000', color: '#ffffff', fontSize: '13px', borderRadius: '12px', padding: '14px 28px', textDecoration: 'none', fontWeight: 'bold' as const, letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '12px', color: '#999999', margin: '30px 0 0' }
